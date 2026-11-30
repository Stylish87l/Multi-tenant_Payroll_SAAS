import logger from './logger.js';
import { REFRESH_TTL_MS } from '../utils/authTokens.js';

/**
 * Shared Refresh Cookie Configuration.
 *
 * Production can use SameSite=Lax when the frontend proxies API and GraphQL
 * requests through its own origin. This makes the refresh cookie first-party.
 * Direct cross-origin deployments retain the existing SameSite=None default.
 */
export const REFRESH_COOKIE_NAME = 'refreshToken';
export const REFRESH_COOKIE_PATH = '/';
// Derived from JWT_REFRESH_EXPIRES_IN so JWT, DB row and cookie always agree.
export const REFRESH_COOKIE_MAX_AGE_MS = REFRESH_TTL_MS;

/** Optional shared parent domain for deployments on the same registrable domain. */
const COOKIE_DOMAIN = process.env.REFRESH_COOKIE_DOMAIN?.trim() || undefined;
const configuredSameSite = process.env.REFRESH_COOKIE_SAME_SITE?.trim().toLowerCase();
const validSameSiteValues = new Set(['lax', 'strict', 'none']);

if (configuredSameSite && !validSameSiteValues.has(configuredSameSite)) {
  throw new Error('REFRESH_COOKIE_SAME_SITE must be one of: lax, strict, none.');
}

export const REFRESH_COOKIE_SAME_SITE = configuredSameSite || (
  process.env.NODE_ENV === 'production' ? 'none' : 'lax'
);

if (process.env.NODE_ENV === 'production' && REFRESH_COOKIE_SAME_SITE === 'none' && !COOKIE_DOMAIN) {
  logger.warn(
    'Refresh cookies are configured for cross-site use without a shared cookie domain. ' +
    'Safari/iOS may block them; use the Vercel same-origin API proxy with REFRESH_COOKIE_SAME_SITE=lax.'
  );
}

const baseOptions = () => {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProd, // HTTPS only in production
    sameSite: REFRESH_COOKIE_SAME_SITE,
    path: REFRESH_COOKIE_PATH,
    ...(isProd && COOKIE_DOMAIN ? { domain: COOKIE_DOMAIN } : {}),
  };
};

export const getRefreshCookieOptions = () => ({ ...baseOptions(), maxAge: REFRESH_COOKIE_MAX_AGE_MS });

/** Express 5 ignores maxAge/expires on clearCookie, so only the matching attributes are passed. */
export const getClearCookieOptions = () => baseOptions();
