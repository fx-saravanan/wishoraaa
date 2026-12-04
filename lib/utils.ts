/** The upcoming New Year (current year before July, next year after). */
export const NEW_YEAR = (() => {
  const d = new Date();
  return d.getMonth() >= 6 ? d.getFullYear() + 1 : d.getFullYear();
})();

/** Local-time midnight at the start of the upcoming New Year (call in the browser). */
export const newYearLocal = () => new Date(NEW_YEAR, 0, 1, 0, 0, 0, 0);

export const telegramUrl = (url: string, text: string) => `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`;
export const xUrl = (url: string, text: string) => `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
export const mailtoUrl = (subject: string, body: string) => `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
export const smsUrl = (body: string) => `sms:?&body=${encodeURIComponent(body)}`;

/** Google Calendar reminder for a sealed greeting. */
export function calendarUrl(title: string, startIso: string, details: string) {
  const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const start = new Date(startIso);
  const end = new Date(start.getTime() + 15 * 60_000);
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${fmt(start)}/${fmt(end)}&details=${encodeURIComponent(details)}`;
}

export const whatsappUrl = (text: string) => `https://wa.me/?text=${encodeURIComponent(text)}`;

const TOKEN_KEY = "wishora:tokens";
export function saveDeleteToken(slug: string, token: string) {
  try {
    const all = JSON.parse(localStorage.getItem(TOKEN_KEY) || "{}");
    all[slug] = token;
    localStorage.setItem(TOKEN_KEY, JSON.stringify(all));
  } catch { /* storage unavailable */ }
}
export function getDeleteToken(slug: string): string | null {
  try { return JSON.parse(localStorage.getItem(TOKEN_KEY) || "{}")[slug] ?? null; } catch { return null; }
}
export function clearDeleteToken(slug: string) {
  try {
    const all = JSON.parse(localStorage.getItem(TOKEN_KEY) || "{}");
    delete all[slug];
    localStorage.setItem(TOKEN_KEY, JSON.stringify(all));
  } catch { /* ignore */ }
}

export function listDeleteTokens(): Record<string, string> {
  try { return JSON.parse(localStorage.getItem(TOKEN_KEY) || "{}"); } catch { return {}; }
}
