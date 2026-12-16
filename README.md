# 🔐 OAuth-OIDC-Core

[![Live Demo](https://img.shields.io/badge/Live%20App-Render-46E3B7?style=for-the-badge&logo=render&logoColor=white)](https://oauth-oidc-core.onrender.com/)
[![Node.js](https://img.shields.io/badge/Node.js-v18%2B-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express-5.x-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/atlas)
[![OIDC](https://img.shields.io/badge/OpenID%20Connect-PKCE%20S256-F78C40?style=for-the-badge)](https://openid.net/specs/openid-connect-core-1_0.html)
[![RS256](https://img.shields.io/badge/JWT-RS256%20%2B%20JWKS-6366F1?style=for-the-badge)](https://datatracker.ietf.org/doc/html/rfc7517)

> 🌐 **Live OIDC Console**: [https://oauth-oidc-core.onrender.com/](https://oauth-oidc-core.onrender.com/)  
> ⚡ **Zero-Friction Testing**: Includes a built-in **Interactive OIDC & PKCE Playground** (`/`), **1-Click Demo Login**, **ID Token Decoder**, and **Live Refresh Token Reuse Attack Simulator**.

A production-grade **OAuth 2.0 & OpenID Connect (OIDC) Identity Provider** built from scratch using Node.js, Express 5, MongoDB, and `jose`—without relying on turnkey OIDC server wrappers.

---

## ✨ Key Security & Protocol Features

- **OIDC Discovery & JWKS** — Standard `/.well-known/openid-configuration` and `/.well-known/jwks.json` publishing 2048-bit RSA public keys.
- **Authorization Code Flow + PKCE (`S256`)** — Single-use authorization codes (5-minute TTL) cryptographically bound to the client's SHA-256 `code_challenge`.
- **Asymmetric `RS256` ID Tokens** — Signed with PKCS#8 RSA private key (auto-generated on startup if missing) with `nonce`, `aud`, `iss`, and scoped claims (`openid`, `email`, `profile`).
- **Pairwise Subject Identifiers (`sub`)** — Computes `sha256(userId:clientId)` so a user's `sub` cannot be correlated across different OAuth clients.
- **Refresh Token Rotation & Reuse Detection** — Refresh tokens are SHA-256 hashed in MongoDB and rotated on every use. Replaying a previously rotated/revoked token triggers **automatic family revocation** for that `(user, client)` pair.
- **Interactive Recruiter Playground** — Built-in web UI (`public/index.html`, `public/login.html`, `public/callback.html`) to test the entire OIDC handshake live in any browser without Postman or an external client.

---

## 🔄 Protocol Sequence (Authorization Code + PKCE)

```mermaid
sequenceDiagram
    autonumber
    participant Client as Browser / Demo Client
    participant Auth as OIDC Provider (/oidc)
    participant DB as MongoDB Atlas

    Client->>Client: Generate code_verifier & S256 code_challenge
    Client->>Auth: GET /oidc/authorize (client_id, code_challenge, state, nonce)
    Auth-->>Client: Redirect to /login.html
    Client->>Auth: POST /api/auth/login (or 1-Click Demo User)
    Auth->>DB: Store single-use AuthCode (5 min TTL)
    Auth-->>Client: Redirect to /callback.html?code=...&state=...
    Client->>Auth: POST /oidc/token (code + code_verifier + client_secret)
    Auth->>DB: Verify PKCE S256 & consume AuthCode
    Auth-->>Client: RS256 id_token (pairwise sub) + access_token + refresh_token
    Client->>Auth: GET /oidc/userinfo (Bearer access_token)
    Auth-->>Client: Scoped user claims
```

---

## 🧪 Live Interactive Playground Walkthrough

Open the deployed root URL (`/`) in any private browser window:

1. **Inspect Discovery & JWKS** — Click `GET openid-configuration` or `GET jwks.json` to view live OIDC metadata and the RSA public key.
2. **1-Click Client & Login Flow** — Click **⚡ 1-Click: Register Client & Start Login Flow** (registers a demo OAuth client, generates PKCE `S256` keys in Web Crypto, and opens `/oidc/authorize`).
3. **1-Click Demo Sign-In** — On `/login.html`, click **⚡ Instant Demo User & Authorize**.
4. **Inspect Tokens & Test Security** — On `/callback.html`, inspect the decoded `RS256` ID Token (including the pairwise `sub`), `/oidc/userinfo`, and click **🔄 Rotate Refresh Token** followed by **🛡️ Replay Old Token** to see reuse detection revoke the token family in real time.

---

## 📁 Project Structure

```text
.
├── .github/workflows/
│   └── keep-alive.yml      # Scheduled /health ping to keep Render warm
├── cert/                   # 2048-bit RSA keypair (auto-generated if missing)
├── public/
│   ├── index.html          # Interactive OIDC & PKCE Playground
│   ├── login.html          # Login & 1-Click Demo Authorization UI
│   └── callback.html       # Code Exchange, ID Token Decoder & Reuse Tester
├── scripts/
│   └── generate-keys.js    # Manual RSA keypair generator
├── src/
│   ├── app.js              # Express 5 app, /.well-known/*, /health
│   ├── common/             # MongoDB connection, JWT/RSA utils, Joi middleware
│   └── module/
│       ├── auth/           # User accounts, bcrypt hashing, JWT auth
│       ├── client/         # OAuth client registry
│       └── oidc/           # Authorize, token, userinfo, PKCE, JWKS, discovery
├── docker-compose.yml      # Local MongoDB 8.0 on port 27019
├── env.example
└── server.js
```

---

## 🚀 Deploying to Render

1. **Create a free MongoDB Atlas cluster** (or use an existing one) and allow network access (`0.0.0.0/0`).
2. **Create a Web Service on Render** connected to `dev-ops-om/OAuth-OIDC-Core`:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
3. **Set Environment Variables on Render:**
   - `MONGODB_URI`: Your MongoDB Atlas connection string
   - `JWT_ACCESS_SECRET`: Any strong random string
   - `JWT_REFRESH_SECRET`: Any strong random string
   - `NODE_ENV`: `production`
   - *(Optional)* `OIDC_ISSUER`: Your Render URL (e.g. `https://oauth-oidc-core.onrender.com` — automatically falls back to `RENDER_EXTERNAL_URL` if omitted)
4. RSA keys (`cert/private.pem` & `cert/public.pem`) are **automatically generated on startup** if missing.

---

## 📡 API Endpoints

### OIDC & Discovery
| Method | Path | Description |
| :--- | :--- | :--- |
| `GET` | `/.well-known/openid-configuration` | OIDC discovery metadata |
| `GET` | `/.well-known/jwks.json` | Public RSA keys in JWK format |
| `GET` | `/oidc/authorize` | Authorization endpoint (redirects to `/login.html` if unauthenticated) |
| `POST` | `/oidc/token` | Exchange `authorization_code` or `refresh_token` for tokens |
| `GET` | `/oidc/userinfo` | Returns scoped claims (`sub`, `email`, `name`) |

### Client Registry & User Auth
| Method | Path | Description |
| :--- | :--- | :--- |
| `POST` | `/api/client/register` | Register a new OAuth client (`app_name`, `redirect_uris`) |
| `GET` | `/api/client/:clientId` | Fetch client metadata |
| `POST` | `/api/auth/register` | Register a user account |
| `POST` | `/api/auth/login` | Authenticate user and issue JWTs |
| `GET` | `/health` | Health check (Express + MongoDB status) |
