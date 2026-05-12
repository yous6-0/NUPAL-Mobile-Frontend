/**
 * JWT Utilities for extracting user role and identity from tokens.
 * Mirrors the web platform's `lib/auth.ts` parseJwt logic.
 */

export interface JwtPayload {
  nameid?: string;
  sub?: string;
  email?: string;
  unique_name?: string;
  name?: string;
  role?: string;
  exp?: number;
  iat?: number;
}

/**
 * Decode a JWT token and return the payload.
 * Works in React Native without `window.atob`.
 */
export function parseJwt(token: string): JwtPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;

    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');

    // Pad with '=' to make valid base64
    const padded = base64 + '=='.slice(0, (4 - (base64.length % 4)) % 4);

    // React Native compatible base64 decode
    const raw = globalThis.atob(padded);
    const jsonPayload = decodeURIComponent(
      raw
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );

    return JSON.parse(jsonPayload) as JwtPayload;
  } catch (e) {
    console.warn('[jwtUtils] Failed to parse JWT:', e);
    return null;
  }
}

/**
 * Extract the user role from a JWT token.
 * Returns 'admin' or 'student'.
 */
export function getUserRoleFromToken(token: string): 'admin' | 'student' {
  const payload = parseJwt(token);
  if (!payload) return 'student';
  // .NET's ClaimTypes.Role serialises as "role" in JWT
  return payload.role === 'admin' ? 'admin' : 'student';
}
