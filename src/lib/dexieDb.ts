/**
 * IndexedDB cho Guest/Demo Mode (Dexie.js).
 * Chuỗi index trong `stores()` chỉ khai báo khóa chính + cột cần truy vấn,
 * KHÔNG phải toàn bộ cột — Dexie lưu nguyên object.
 * Đổi cấu trúc index => tăng số version và thêm `.version(n)` mới (không sửa version cũ).
 */
import Dexie, { type EntityTable } from 'dexie'
import type { AlgoProblem, Mistake, Note, Profile, Subject } from '@/types/domain'

export interface MetaEntry {
  key: string
  value: string
}

/** Profile là bản ghi đơn lẻ -> lưu với khóa cố định 'me'. */
export interface ProfileRecord extends Profile {
  key: 'me'
}

export class StudyOSGuestDb extends Dexie {
  meta!: EntityTable<MetaEntry, 'key'>
  profile!: EntityTable<ProfileRecord, 'key'>
  subjects!: EntityTable<Subject, 'id'>
  notes!: EntityTable<Note, 'id'>
  mistakes!: EntityTable<Mistake, 'id'>
  algoProblems!: EntityTable<AlgoProblem, 'id'>

  constructor(name = 'studyos-guest') {
    super(name)
    this.version(1).stores({
      meta: 'key',
      profile: 'key',
      subjects: 'id, examDate, isArchived',
      notes: 'id, subjectId, title',
      mistakes: 'id, subjectId, mastered',
      algoProblems: 'id, status',
    })
  }
}

let singleton: StudyOSGuestDb | null = null

/** Một kết nối IndexedDB duy nhất cho cả app (mở nhiều kết nối gây khóa khi nâng version). */
export function getGuestDb(): StudyOSGuestDb {
  singleton ??= new StudyOSGuestDb()
  return singleton
}
