import type { Placement } from './types.ts';

/** Attributes that mark a link as an approved WhatsApp control. Safe in server components. */
export const waLead = (placement: Placement) => ({
  'data-wa-lead': '',
  'data-wa-placement': placement,
});
