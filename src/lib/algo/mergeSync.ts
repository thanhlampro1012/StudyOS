/**
 * Gộp bài tập đồng bộ từ nền tảng (Codeforces...) vào bài đã có — hàm thuần, dùng chung
 * cho cả Guest và Supabase repository.
 *
 * Quy tắc: nguồn ngoài chỉ được cập nhật "dữ kiện" của bài (tên, link, rating, tags, kết quả nộp).
 * Mọi thứ người học tự viết (snippet, ghi chú, độ phức tạp) được giữ nguyên, và trạng thái
 * không bao giờ bị hạ cấp (đã AC thì không quay về "đang làm" chỉ vì lần nộp sau bị WA).
 */
import type { AlgoProblem, AlgoStatus, NewAlgoProblem } from '@/types/domain'

const RANK: Record<AlgoStatus, number> = { todo: 0, attempted: 1, needs_review: 2, solved: 3 }

/** Trạng thái sau khi gộp: lấy mức cao hơn; riêng "cần ôn lại" do người học đặt thì giữ. */
export function mergeStatus(current: AlgoStatus, incoming: AlgoStatus): AlgoStatus {
  if (current === 'needs_review' && incoming === 'solved') return 'needs_review'
  return RANK[incoming] > RANK[current] ? incoming : current
}

export type SyncFields = Pick<AlgoProblem, 'title' | 'url' | 'rating' | 'tags' | 'status' | 'wrongAttempts' | 'solvedAt'>

/** Các trường cần ghi đè lên bài đã có (chỉ những trường đồng bộ). */
export function mergeSyncFields(existing: AlgoProblem, incoming: NewAlgoProblem): SyncFields {
  return {
    title: incoming.title.trim() || existing.title,
    url: incoming.url ?? existing.url,
    rating: incoming.rating ?? existing.rating,
    tags: incoming.tags?.length ? [...new Set([...existing.tags, ...incoming.tags])] : existing.tags,
    status: mergeStatus(existing.status, incoming.status ?? 'todo'),
    wrongAttempts: Math.max(existing.wrongAttempts, incoming.wrongAttempts ?? 0),
    // Giữ ngày AC sớm nhất
    solvedAt: [existing.solvedAt, incoming.solvedAt ?? null].filter((d): d is string => !!d).sort()[0] ?? null,
  }
}

export const syncKey = (p: { platform: string; externalId: string | null | undefined }) => `${p.platform}:${p.externalId ?? ''}`
