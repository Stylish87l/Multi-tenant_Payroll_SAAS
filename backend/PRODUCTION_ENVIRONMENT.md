# Backend production environment

## Required CSRF signing key

The backend requires a dedicated `CSRF_SECRET` at startup. It must contain at least 32 bytes and must be independent from both JWT signing secrets.

Generate a value locally:

```sh
openssl rand -hex 32
```

Set the resulting value as a backend environment variable in the deployment platform and in local `backend/.env` files. Do not commit the value, put it in a frontend `VITE_*` variable, or reuse `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET`.

The server intentionally fails fast when this variable is missing or shorter than 32 bytes. This prevents the CSRF endpoint from accepting an absent or weak signing key at runtime.

## Refresh-cookie deployment mode

When the Vercel frontend proxies `/api/*` and `/graphql` to the backend on the same browser origin, set the backend environment variable:

```text
REFRESH_COOKIE_SAME_SITE=lax
```

Leave `REFRESH_COOKIE_DOMAIN` unset in this same-origin proxy mode. The browser stores a host-only cookie for the Vercel frontend host; the Vercel rewrites forward the relevant API requests to the backend.

The backend defaults to `SameSite=None` in production for deployments that still make direct cross-origin browser requests. Do not set `SameSite=Lax` until the Vercel same-origin rewrites are deployed and verified, or cross-origin refresh requests may stop sending the cookie.
