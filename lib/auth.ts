export const ADMIN_COOKIE_NAME = 'aol_admin_session';

export async function getExpectedToken(): Promise<string> {
  const passcode = process.env.ADMIN_PASSCODE;
  if (!passcode) return '';

  const data = new TextEncoder().encode(`aol-attendance-v1:${passcode}`);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function isValidAdminCookie(cookieValue?: string): Promise<boolean> {
  const expected = await getExpectedToken();
  if (!expected || !cookieValue) return false;
  return cookieValue === expected;
}