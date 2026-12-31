'use client';

import { useEffect, useState, useSyncExternalStore, type FormEvent } from 'react';
import { consentSnapshot, readConsent, subscribeConsent, writeConsent } from './consent.ts';
import { consentCopy, type ConsentLocale } from './consent-copy.ts';
import { initWhatsAppTracking, isTrackingActive } from './index.ts';
import { hasSignals } from './signals.ts';
import type { TrackingConfig } from './types.ts';
import styles from './consent.module.css';

interface Props {
  /** Must keep the same identity between renders. */
  config: TrackingConfig;
  locale: ConsentLocale;
}

const REOPEN = 'wa-tracking-reopen';
const never = () => () => {};

/** Starts WhatsApp click tracking and asks for permission. Shows nothing while tracking is off. */
export function WhatsAppTracking({ config, locale }: Props) {
  const active = useSyncExternalStore(never, () => isTrackingActive(config), () => false);
  const undecided = useSyncExternalStore(subscribeConsent, () => consentSnapshot() === '', () => false);
  const [reopened, setReopened] = useState(false);

  useEffect(() => initWhatsAppTracking(config), [config]);
  useEffect(() => {
    const reopen = () => setReopened(true);
    window.addEventListener(REOPEN, reopen);
    return () => window.removeEventListener(REOPEN, reopen);
  }, []);

  if (!active || !(undecided || reopened)) return null;

  const copy = consentCopy[locale];
  const choose = (analytics: boolean, signals: boolean) => {
    writeConsent({ analytics, signals });
    setReopened(false);
  };
  const allow = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    choose(true, new FormData(event.currentTarget).has('signals'));
  };

  return (
    <form className={styles.notice} onSubmit={allow} aria-labelledby="wa-consent-title">
      <p className={styles.title} id="wa-consent-title">{copy.title}</p>
      <p>{copy.text}</p>
      {hasSignals(config) && (
        <label className={styles.option}>
          <input type="checkbox" name="signals" defaultChecked={readConsent().signals} />
          {copy.signals}
        </label>
      )}
      <div className={styles.actions}>
        <button type="button" onClick={() => choose(false, false)}>{copy.decline}</button>
        <button type="submit">{copy.allow}</button>
      </div>
    </form>
  );
}

/** Footer button that opens the notice again, so visitors can change their choice. */
export function TrackingChoicesButton({ config, locale }: Props) {
  const active = useSyncExternalStore(never, () => isTrackingActive(config), () => false);
  if (!active) return null;

  return (
    <button type="button" className={styles.manage} onClick={() => window.dispatchEvent(new Event(REOPEN))}>
      {consentCopy[locale].manage}
    </button>
  );
}
