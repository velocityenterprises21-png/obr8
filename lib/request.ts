import 'server-only';

export function clientIp(req: Request): string | null {
  return req.headers.get('x-real-ip') ?? req.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? null;
}

export const isEmail = (value: unknown): value is string =>
  typeof value === 'string' && value.length <= 254 && /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]{2,}$/.test(value);

const hits = new Map<string, number[]>();

/** Best-effort limit per server instance: 5 form posts per IP every 10 minutes. */
export function tooManyRequests(req: Request, form: string): boolean {
  const now = Date.now();
  const key = `${form}:${clientIp(req) ?? 'unknown'}`;
  const recent = (hits.get(key) ?? []).filter((t) => now - t < 600_000);
  if (hits.size > 5000) hits.clear();
  hits.set(key, [...recent, now]);
  return recent.length >= 5;
}
