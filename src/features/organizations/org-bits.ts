import type { BitKind } from '@/mascot/bit-frames';
import type { BitMood } from '@/mascot/bit-moods';
import type { StateKind } from '@/mascot/state-bits';

/**
 * The Bit of each state of the organization's problem and limit tabs and of the archive notice.
 * Change a placement here.
 */
export const ORG_BITS = {
  listEmpty: 'empty',
  forbidden: 'forbidden',
  filteredEmpty: 'asleep',
  bulkRefused: 'sweat',
  tagsEmpty: 'writing',
  ledgerEmpty: 'asleep',
} as const satisfies Record<string, StateKind | BitKind | BitMood>;
