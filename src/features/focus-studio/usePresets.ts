import { useProfile } from '@/features/subjects/useSubjects'
import type { StudyPreset } from '@/types/domain'
import { DEFAULT_PRESETS } from './presets'

/** Preset của người dùng (từ hồ sơ), rơi về bộ mặc định khi hồ sơ chưa có. */
export function usePresets(): StudyPreset[] {
  const profile = useProfile()
  const presets = profile.data?.studyPresets
  return presets && presets.length > 0 ? presets : DEFAULT_PRESETS
}
