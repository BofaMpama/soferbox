// The public origin is intentionally independent of ephemeral preview deployment URLs.
export const SITE_ORIGIN = 'https://soferbox.vercel.app';
export const SITE_NAME = 'SoferBox';
export const AUTHOR_NAME = 'Bofa Mpama';
export function publicUrl(path: string) { return new URL(path, SITE_ORIGIN).href; }
