/**
 * Focus Dock state (Zustand) — module-level, sống ngoài cây React nên không bao giờ bị
 * reset khi chuyển trang hay đổi chế độ Guest/Cloud. Logic thời gian nằm ở `lib/timer.ts`
 * (hàm thuần); store chỉ điều phối: gọi hàm thuần + phát hiệu ứng phụ (âm thanh).
 */
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { audioEngine } from '@/lib/audioEngine'
import type { AudioMix, StudyPreset } from '@/types/domain'
import {
  IDLE,
  finishTimer,
  focusedMinutes,
  pauseTimer,
  resumeTimer,
  startTimer,
  tickTimer,
  type TimerState,
} from './lib/timer'
import { mergePersisted, type FinishedSession, type FocusConfig, type PersistedFocus } from './focusPersistence'
import { SILENT_MIX } from './presets'

export interface FocusState extends PersistedFocus {
  /** Âm thanh đang phát — không lưu lại vì trình duyệt yêu cầu thao tác người dùng để phát tiếng. */
  audioOn: boolean
  start: () => void
  pause: () => void
  resume: () => void
  /** Kết thúc phiên focus sớm (hoặc chốt Flowtime) -> mở Micro-Log. */
  finish: () => void
  /** Hủy phiên, không ghi nhật ký. */
  cancel: () => void
  startBreak: () => void
  tick: (now: number) => void
  applyPreset: (preset: StudyPreset) => void
  setConfig: (patch: Partial<FocusConfig>) => void
  setMix: (patch: Partial<AudioMix>) => void
  setAudioOn: (on: boolean) => void
  setMasterVolume: (volume: number) => void
  setSubject: (subjectId: string | null) => void
  setZenMode: (on: boolean) => void
  clearPendingLog: () => void
}

const DEFAULTS: PersistedFocus = {
  timer: IDLE,
  config: { mode: 'pomodoro', focusMinutes: 25, breakMinutes: 5 },
  mix: SILENT_MIX,
  masterVolume: 0.8,
  activePresetId: null,
  activePresetName: null,
  subjectId: null,
  zenMode: false,
  pendingLog: null,
}

/** Phiên focus ngắn hơn 1 phút không đáng ghi nhật ký (bấm nhầm, thử nút). */
export const MIN_LOGGED_MINUTES = 1

export const useFocusStore = create<FocusState>()(
  persist(
    (set, get) => {
      /** Chuyển sang trạng thái kết thúc + xử lý theo pha (focus -> Micro-Log, break -> về idle). */
      const settle = (finished: TimerState, now: number) => {
        if (finished.status !== 'finished') return
        audioEngine.chime()
        const s = get()
        if (finished.phase === 'break') {
          set({ timer: IDLE })
          return
        }
        const actualMinutes = focusedMinutes(finished, now)
        const pendingLog: FinishedSession | null =
          actualMinutes < MIN_LOGGED_MINUTES
            ? null
            : {
                mode: finished.mode,
                presetName: s.activePresetName,
                subjectId: s.subjectId,
                plannedMinutes: Math.round(finished.plannedMs / 60_000),
                actualMinutes,
                audioMix: s.audioOn ? s.mix : null,
                startedAt: finished.startedAt,
                endedAt: finished.endedAt,
              }
        set({ timer: pendingLog ? finished : IDLE, pendingLog })
      }

      return {
        ...DEFAULTS,
        audioOn: false,

        start: () => {
          const { config, audioOn, mix } = get()
          set({ timer: startTimer({ mode: config.mode, minutes: config.focusMinutes }, Date.now()), pendingLog: null })
          if (audioOn) void audioEngine.play(mix)
        },
        pause: () => set({ timer: pauseTimer(get().timer, Date.now()) }),
        resume: () => set({ timer: resumeTimer(get().timer, Date.now()) }),
        finish: () => {
          const now = Date.now()
          settle(finishTimer(get().timer, now), now)
        },
        cancel: () => set({ timer: IDLE, pendingLog: null }),
        startBreak: () => {
          const { breakMinutes } = get().config
          set({ timer: startTimer({ mode: 'pomodoro', phase: 'break', minutes: breakMinutes }, Date.now()) })
        },
        tick: (now) => {
          const { timer } = get()
          const next = tickTimer(timer, now)
          if (next !== timer) settle(next, now)
        },

        applyPreset: (preset) => {
          set({
            activePresetId: preset.id,
            activePresetName: preset.name,
            config: { mode: 'pomodoro', focusMinutes: preset.pomodoroMinutes, breakMinutes: preset.breakMinutes },
            mix: preset.audioMix,
            zenMode: preset.zenMode,
          })
          // Bấm preset là một thao tác người dùng -> được phép bật âm thanh luôn
          get().setAudioOn(true)
        },
        setConfig: (patch) => set({ config: { ...get().config, ...patch }, activePresetId: null, activePresetName: null }),
        setMix: (patch) => {
          const mix = { ...get().mix, ...patch }
          set({ mix })
          if (get().audioOn) void audioEngine.play(mix)
        },
        setAudioOn: (on) => {
          set({ audioOn: on })
          if (on) void audioEngine.play(get().mix)
          else void audioEngine.pause()
        },
        setMasterVolume: (volume) => {
          set({ masterVolume: volume })
          audioEngine.setMasterVolume(volume)
        },
        setSubject: (subjectId) => set({ subjectId }),
        setZenMode: (zenMode) => set({ zenMode }),
        clearPendingLog: () => set({ pendingLog: null, timer: IDLE }),
      }
    },
    {
      name: 'studyos.focusDock',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s): PersistedFocus => ({
        timer: s.timer,
        config: s.config,
        mix: s.mix,
        masterVolume: s.masterVolume,
        activePresetId: s.activePresetId,
        activePresetName: s.activePresetName,
        subjectId: s.subjectId,
        zenMode: s.zenMode,
        pendingLog: s.pendingLog,
      }),
      merge: (persisted, current) => mergePersisted(persisted, current),
      onRehydrateStorage: () => (state) => audioEngine.setMasterVolume(state?.masterVolume ?? 0.8),
    },
  ),
)
