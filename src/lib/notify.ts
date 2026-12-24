/**
 * Tells the notify-visit Edge Function about visits and tracked clicks.
 * Does nothing unless VITE_NOTIFY_URL is set at build time.
 */
const NOTIFY_URL: string = import.meta.env.VITE_NOTIFY_URL || '';
const VISITOR_KEY = 'visitor-tag';

const isExcluded = () => {
  try {
    // Same switch Umami uses, so excluding yourself works for both.
    return localStorage.getItem('umami.disabled') !== null;
  } catch {
    return false;
  }
};

export const startNotifications = () => {
  if (!NOTIFY_URL || location.hostname !== 'devsurafel.github.io' || navigator.webdriver || isExcluded()) return;

  let visitor = '';
  let isNew = true;
  try {
    visitor = sessionStorage.getItem(VISITOR_KEY) ?? '';
    isNew = !visitor;
  } catch {
    // Storage can be unavailable; treat it as a new visit.
  }
  if (!visitor) visitor = Math.random().toString(36).slice(2, 6).padEnd(4, '0');

  const send = (event: string, details: Record<string, string> = {}) => {
    // text/plain avoids a CORS preflight; keepalive lets it finish if the page closes.
    fetch(NOTIFY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify({ event, visitor, ...details }),
      keepalive: true,
    }).catch(() => undefined);
  };

  if (isNew) {
    try {
      sessionStorage.setItem(VISITOR_KEY, visitor);
    } catch {
      // ignore
    }
    let referrer = '';
    try {
      referrer = new URL(document.referrer).hostname;
    } catch {
      // No referrer
    }
    send('visit', {
      referrer: referrer === location.hostname ? '' : referrer,
      campaign: (new URLSearchParams(location.search).get('utm_source') ?? '').slice(0, 60),
      language: navigator.language,
      screen: `${window.screen.width}x${window.screen.height}`,
    });
  }

  const lastSent = new Map<string, number>();
  document.addEventListener('click', (e) => {
    const name = (e.target as Element | null)?.closest?.('[data-umami-event]')?.getAttribute('data-umami-event');
    if (!name || Date.now() - (lastSent.get(name) ?? 0) < 10_000) return;
    lastSent.set(name, Date.now());
    send(name);
  }, true);
};
