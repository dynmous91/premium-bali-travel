'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { setTrackingAllowed } from './consent.ts';
import { consentCopy, type ConsentLocale } from './consent-copy.ts';
import { initWhatsAppTracking, isTrackingActive } from './index.ts';
import { initReferenceCodes } from './reference-client.ts';
import type { TrackingConfig } from './types.ts';
import styles from './consent.module.css';

interface Props {
  /** Must keep the same identity between renders. */
  config: TrackingConfig;
  locale: ConsentLocale;
}

const OPEN = 'wa-tracking-open';
const never = () => () => {};

/** Starts tracking and the reference codes on arrival. The panel shows only after a click on the footer button. */
export function WhatsAppTracking({ config, locale }: Props) {
  const [open, setOpen] = useState(false);

  useEffect(() => initWhatsAppTracking(config), [config]);
  useEffect(() => initReferenceCodes(config), [config]);
  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener(OPEN, show);
    return () => window.removeEventListener(OPEN, show);
  }, []);

  if (!open) return null;

  const copy = consentCopy[locale];
  const choose = (allowed: boolean) => {
    setTrackingAllowed(allowed);
    setOpen(false);
  };

  return (
    <section className={styles.notice} aria-labelledby="wa-consent-title">
      <p className={styles.title} id="wa-consent-title">{copy.title}</p>
      <p>{copy.text}</p>
      <div className={styles.actions}>
        <button type="button" onClick={() => choose(false)}>{copy.turnOff}</button>
        <button type="button" onClick={() => choose(true)}>{copy.keep}</button>
      </div>
    </section>
  );
}

/** Footer button that explains the tracking and lets visitors turn it off. */
export function TrackingChoicesButton({ config, locale }: Props) {
  const active = useSyncExternalStore(never, () => isTrackingActive(config), () => false);
  if (!active) return null;

  return (
    <button type="button" className={styles.manage} onClick={() => window.dispatchEvent(new Event(OPEN))}>
      {consentCopy[locale].manage}
    </button>
  );
}
