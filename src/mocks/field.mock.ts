/** Sync banner state for field shell (J7). Assessment constants live in `@/lib/api/field`. */
export type SyncState = 'synced' | 'syncing' | 'offline' | 'pending';

export {
  assessmentTopics,
  defaultPointsAward,
  rubricLevels,
} from '@/lib/api/field';
