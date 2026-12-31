import type { CardType, Placement } from './types.ts';

/** Attributes that mark a link as an approved WhatsApp control. Safe in server components. */
export const waLead = (placement: Placement) => ({
  'data-wa-lead': '',
  'data-wa-placement': placement,
});

/**
 * Attributes for the outer element of a card. Links and buttons inside it are then counted with the
 * item's name. Use a name that is the same in every language.
 */
export const trackCard = (card: CardType, name: string) => ({
  'data-track-card': card,
  'data-track-item': itemLabel(name),
});

/** "Toyota Alphard (2024)" becomes "toyota-alphard-2024". */
export const itemLabel = (name: string) =>
  name.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 60).replace(/^-|-$/g, '');
