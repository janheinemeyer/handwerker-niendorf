import { SITE_URL } from "@/lib/site";

/**
 * Server-only lead notifier: a Telegram message saying that a new lead came in.
 *
 * It carries no customer data. The lead itself is stored in Supabase and read in
 * /admin. The function takes only the storage result, so form input can't end up
 * in the message.
 *
 * Never import this from a Client Component — TELEGRAM_BOT_TOKEN is a secret.
 */

const STORED_TEXT = `🔧 Neue Anfrage — Handwerk Niendorf\n${SITE_URL}/admin`;

// The visitor was asked to try again or call. After a timeout the row can still
// have been saved, hence /admin first. Vercel keeps logs only for a short time.
const NOT_STORED_TEXT = `⚠️ Handwerk Niendorf: Eine Anfrage konnte wahrscheinlich nicht gespeichert werden.\nErst in ${SITE_URL}/admin nachsehen. Fehlt sie dort, gleich im Vercel-Log nach „[lead] NICHT gespeichert“ suchen, die Daten verfallen dort bald.`;

/**
 * Best-effort Telegram push. Returns true if Telegram accepted the message.
 * Never throws.
 */
export async function notifyTelegram(stored: boolean): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return false;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3000);
  try {
    const res = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: stored ? STORED_TEXT : NOT_STORED_TEXT,
          disable_web_page_preview: true,
        }),
        signal: controller.signal,
      },
    );
    if (!res.ok) {
      console.error(
        "[lead] Telegram send failed:",
        res.status,
        await res.text().catch(() => ""),
      );
      return false;
    }
    return true;
  } catch (err) {
    console.error(
      "[lead] Telegram error:",
      err instanceof Error ? err.message : err,
    );
    return false;
  } finally {
    clearTimeout(timeout);
  }
}
