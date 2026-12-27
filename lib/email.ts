import 'server-only';

export type Email = { to: string; subject: string; text: string; replyTo?: string };

export const canSendEmail = () => Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);

/** Sends up to 100 emails through Resend in one call. Throws if they were not accepted. */
export async function sendEmails(emails: Email[]): Promise<void> {
  const res = await fetch(`${process.env.RESEND_BASE_URL || 'https://api.resend.com'}/emails/batch`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(
      emails.map((e) => ({
        from: process.env.EMAIL_FROM, to: [e.to], subject: e.subject, text: e.text, reply_to: e.replyTo,
      })),
    ),
    signal: AbortSignal.timeout(10_000),
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`Resend responded with HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
}
