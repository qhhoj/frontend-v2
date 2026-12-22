import type { BitKind } from '@/mascot/bit-frames';
import type { BitMood } from '@/mascot/bit-moods';

/** The inline Bit of each public contest screen. Change a placement here, not at the call site. */
export type ExtrasBitPlacement =
  | 'tagNotice'
  | 'rulesHeading'
  | 'rulesRefused'
  | 'rulesCard'
  | 'balloonsHeading'
  | 'balloonsEmpty'
  | 'balloonsAllDelivered'
  | 'balloonRefused'
  | 'printEmpty';

export const EXTRAS_BITS: Record<ExtrasBitPlacement, BitKind | BitMood> = {
  /** Unknown tag in the address, or the catalogue could not be read. */
  tagNotice: 'sweat',
  /** The quill beside the rules dialog title. */
  rulesHeading: 'writing',
  rulesRefused: 'sweat',
  rulesCard: 'writing',
  /** The contest Bit beside the balloon screen title. */
  balloonsHeading: 'contest',
  balloonsEmpty: 'asleep',
  balloonsAllDelivered: 'crown',
  balloonRefused: 'sweat',
  printEmpty: 'asleep',
};
