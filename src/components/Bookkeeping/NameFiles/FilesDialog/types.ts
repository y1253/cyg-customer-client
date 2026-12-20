import { type AccountEntry, type BucketFilter } from '@/lib/name-files'

export type Bucket = Exclude<BucketFilter, null>

/** What the files window shows. */
export type FilesTarget =
  /** A name's folder ('' = Unsorted), maybe opened on one of its three lists. */
  | { kind: 'name'; name: string; filter?: BucketFilter }
  /** A bank / card account: its statements (and any files filed under its name). */
  | { kind: 'account'; account: AccountEntry }
  /** One of the three lists across the whole book (the paperclip button). */
  | { kind: 'bucket'; bucket: Bucket }
