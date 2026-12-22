import type { BitKind } from './bit-frames';
import type { BitMood } from './bit-moods';

export type StateKind =
  | 'empty'
  | 'communityEmpty'
  | 'error'
  | 'signIn'
  | 'forbidden'
  | 'notFound'
  | 'success'
  | 'sent'
  | 'staff';

/** The Bit drawn for a state: a still mood, an approved moving kind, or the crying 404 Bit. */
export type BitVariant = BitMood | BitKind | 'crying';

/** Which Bit each page state shows. To change a variant, edit its entry here, not the callers. */
export const STATE_BITS: Record<StateKind, { variant: BitVariant; labelKey: string }> = {
  empty: { variant: 'asleep', labelKey: 'bit.asleep' },
  communityEmpty: { variant: 'community', labelKey: 'bit.community' },
  error: { variant: 'sweat', labelKey: 'bit.rejected' },
  signIn: { variant: 'security', labelKey: 'bit.security' },
  forbidden: { variant: 'security', labelKey: 'bit.security' },
  notFound: { variant: 'crying', labelKey: 'notFound.bitLabel' },
  success: { variant: 'crown', labelKey: 'bit.accepted' },
  sent: { variant: 'envelope', labelKey: 'bit.envelope' },
  staff: { variant: 'staff', labelKey: 'bit.staff' },
};
