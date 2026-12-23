# Deploy: Contabo + Dokploy

| Service | Dokploy type | Domain | Port |
| --- | --- | --- | --- |
| Postgres | Database (Postgres) | internal only | 5432 |
| Redis | Database (Redis) | internal only | 6379 |
| Backend + Admin | Application (Dockerfile) | `nback.theaquasphere.org` (admin at `/app`) | 9000 |
| Storefront | Application (Dockerfile) | `nigaar.theaquasphere.org` | 8000 |

Order is fixed: **DNS -> Postgres -> Redis -> Backend -> admin user + publishable key -> Storefront.**
The storefront build fails without a publishable key, which only exists after the backend has run its migrations.

## 0. DNS (Cloudflare)

Add two `A` records pointing to the Contabo server IPv4:

- `nback` -> `<CONTABO_IP>`
- `nigaar` -> `<CONTABO_IP>`

Set Proxy status to **DNS only** (grey cloud) until Let's Encrypt has issued the certificates.

## 1. Postgres and Redis

Open each database service -> **Deploy**. Wait for status `running`.
Copy each **Internal Connection URL** (host = the service's app name, not `localhost`).

## 2. Backend application

**General -> Provider:** GitHub, repo `nigaar_ecommerce`, branch `main`.
**Build Type:** `Dockerfile`

- Docker File: `apps/backend/Dockerfile`
- Docker Context Path: `.`

**Environment:**

```env
DATABASE_URL=<Postgres internal connection URL>?sslmode=disable
REDIS_URL=<Redis internal connection URL>
JWT_SECRET=<64 hex chars>
COOKIE_SECRET=<64 hex chars, different>
AUTH_MFA_ENCRYPTION_KEY=<64 hex chars, different>
STORE_CORS=https://nigaar.theaquasphere.org
ADMIN_CORS=https://nback.theaquasphere.org
AUTH_CORS=https://nback.theaquasphere.org,https://nigaar.theaquasphere.org
MEDUSA_BACKEND_URL=https://nback.theaquasphere.org
```

`?sslmode=disable` is required. Medusa enables SSL (`rejectUnauthorized: false`) for any database host that is not `localhost`/`127.0.0.1` unless the URL says `sslmode=disable`. Dokploy's internal Postgres has no SSL, so without it the handshake fails silently and migrations time out after 10 s.

Generate each secret (PowerShell, run 3 times):

```powershell
$b = New-Object byte[] 32; [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($b); -join ($b | ForEach-Object { '{0:x2}' -f $_ })
```

**Volume (uploaded pictures):** Advanced > Volumes / Mounts > Volume Mount, name `nigaar-uploads`, mount path `/app/apps/backend/.medusa/server/static`. Redeploy after adding it. Without it every deploy deletes the pictures uploaded in the admin. `MEDUSA_BACKEND_URL` must be set, the picture links are built from it.

**Domains:** host `nback.theaquasphere.org`, path `/`, container port `9000`, HTTPS on, certificate `Let's Encrypt`.

**Deploy.** On start the container runs `medusa db:migrate` (creates tables, region, publishable key), then `medusa start`.
Check: `https://nback.theaquasphere.org/health` returns `OK`.

### Create the admin user (once)

Backend application -> Docker terminal:

```sh
cd /app/apps/backend/.medusa/server && /app/node_modules/.bin/medusa user -e <email> -p <password>
```

Log in at `https://nback.theaquasphere.org/app` -> Settings -> Publishable API Keys -> copy the key (`pk_...`).

## 3. Storefront application

**Build Type:** `Dockerfile`

- Docker File: `apps/storefront/Dockerfile`
- Docker Context Path: `.`

**Build-time arguments AND Environment** (set the same values in both; `NEXT_PUBLIC_*` is baked in at build):

```env
NEXT_PUBLIC_MEDUSA_BACKEND_URL=https://nback.theaquasphere.org
NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=pk_...
NEXT_PUBLIC_DEFAULT_REGION=dk
NEXT_PUBLIC_BASE_URL=https://nigaar.theaquasphere.org
```

`NEXT_PUBLIC_DEFAULT_REGION` must be a country inside an existing region. The seed creates: gb, de, dk, se, fr, es, it.

**Domains:** host `nigaar.theaquasphere.org`, path `/`, container port `8000`, HTTPS on, `Let's Encrypt`.

**Deploy.**

## Notes

- Changing any `NEXT_PUBLIC_*` value requires a storefront **rebuild**, not just a restart.
- `MEDUSA_RUN_MIGRATIONS=false` on the backend skips migrations at start.
- Without `REDIS_URL`, the backend falls back to in-memory event bus, workflow engine, locking and cache (not for production).
