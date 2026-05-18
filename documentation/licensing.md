# Licensing

`@videolab/core` ships with an optional licensing layer that gates two export
behaviours. Hosts that pass a valid license token at startup get the full
pipeline; hosts that don't get a degraded "unlicensed" mode.

This document covers:

1. [How licensing works](#how-it-works)
2. [What changes in unlicensed mode](#unlicensed-mode-restrictions)
3. [Generating the signing keypair (library author, once)](#1-generate-the-signing-keypair)
4. [Embedding the public key in the build (library author)](#2-embed-the-public-key-in-the-library)
5. [Issuing license tokens to customers (library author, per customer)](#3-issue-a-license-token)
6. [Pinning a token to specific origins](#pinning-a-token-to-specific-origins)
7. [Consuming a license in a host application](#4-consume-the-license-in-a-host-app)
8. [Surfacing restrictions in your UI](#5-surface-restrictions-in-your-ui)
9. [Crypto details](#crypto-details)
10. [Threat model and limitations](#threat-model-and-limitations)
11. [File map](#file-map)

---

## How it works

The system uses **asymmetric signatures**: a private key (held by the library
author) signs license tokens, and a public key (embedded in every published
build of the library) verifies them.

```
┌───────────────────────────┐                ┌──────────────────────────┐
│  scripts/generate-keypair │  one-time      │ private-key.b64 (SECRET) │
│  (Node, on dev machine)   ├──────────────> │ public-key.b64           │
└───────────────────────────┘                └────────────┬─────────────┘
                                                          │
                                  paste base64 string     │
                                                          ▼
                                  ┌──────────────────────────────────┐
                                  │  src/license/publicKey.ts        │
                                  │  LICENSE_PUBLIC_KEY_SPKI_BASE64  │
                                  └────────────┬─────────────────────┘
                                               │ tsup build
                                               ▼
                                  ┌──────────────────────────────────┐
                                  │  dist/index.js  (shipped to app) │
                                  └──────────────────────────────────┘

┌───────────────────────────┐                      ┌────────────────────────┐
│ scripts/sign-license.mjs  │  per customer        │  license token         │
│ (signs JSON payload with  ├────────────────────> │  <payloadB64>.<sigB64> │
│  private key)             │                      └──────────┬─────────────┘
└───────────────────────────┘                                 │
                                                              ▼
                                                   configure({ licenseKey: ... })
                                                              │
                                                              ▼
                                                  validateLicense() in browser
                                                  (Web Crypto verify with the
                                                   embedded public key)
```

A token looks like:

```
<base64url(payloadJson)>.<base64url(signatureBytes)>
```

The payload is a small JSON document:

```json
{
  "v": 1,
  "id": "1485aef4-7574-4de2-a456-ed4715acc2a6",
  "licensee": "Acme Corp",
  "issued": 1779130250926,
  "expires": 4070908800000,
  "audience": ["app.acme.com", "*.acme.dev", "localhost"]
}
```

`audience` is optional. When present, the verifier rejects the token unless
`location.hostname` matches one of the listed entries — see
[Pinning a token to specific origins](#pinning-a-token-to-specific-origins).

The signature is over the **base64url-encoded payload bytes** (not the raw JSON),
which means the verifier never has to re-canonicalize JSON. The signature
algorithm is `ECDSA / P-256 / SHA-256`, encoded as raw `r || s` (IEEE P1363) so
Web Crypto can verify it directly.

---

## Unlicensed-mode restrictions

When the library has no valid license, [`VideoExporter.export()`](../src/export/videoExporter.ts)
behaves differently depending on whether the export can be done as a pure
passthrough (no decode/encode) or requires transcoding:

| Export path | Unlicensed behaviour |
| --- | --- |
| **Passthrough** (single segment, codec match, no overlays/filters/effects) | Output limited to **30 seconds**. Longer projects throw [`UnlicensedExportError`](../src/export/videoExporter.ts) with `restriction: 'passthrough-duration-limit'`. |
| **Transcoding** (any other case — multiple segments, overlays, trims, codec change, etc.) | A bright yellow text watermark **"Created with an unlicensed version of Videolab"** is drawn across the bottom of every frame for the full duration of the export. |

There are **no other restrictions**. Preview, editing, decoding, audio mixing,
and the rest of the pipeline are unaffected. The gate runs only inside
`VideoExporter.export()`.

The pipeline waits for license verification to complete before applying the
gate, so a host can call `configure({ licenseKey })` immediately followed by
`exporter.export()` without race conditions — `export()` calls
`await awaitLicenseReady()` internally.

---

## 1. Generate the signing keypair

Do this **once**, ever, on a trusted machine. The private key never leaves that
machine, never gets committed, and never gets shared.

```bash
npm run license:keygen
# or:  node scripts/generate-keypair.mjs [--out license-keys]
```

Output:

```
license-keys/
├── public-key.b64    # base64 SPKI — safe to share / commit if you want
└── private-key.b64   # base64 PKCS8 — KEEP SECRET
```

The script also prints the public key to stdout so you can copy it directly.

`license-keys/` is already in [`.gitignore`](../.gitignore). For long-term storage,
move `private-key.b64` to a password manager, hardware token, or a private key
vault. If you lose it you cannot issue new tokens; if it leaks anyone can issue
tokens that your customers will accept.

> **Rotation:** to rotate keys, generate a new pair, embed the new public key,
> ship a new library version, and reissue tokens. Previously-issued tokens stop
> verifying as soon as the new build ships. There is no built-in revocation
> list — rotation is the revocation mechanism.

---

## 2. Embed the public key in the library

Open [`src/license/publicKey.ts`](../src/license/publicKey.ts) and paste the
base64 string from `license-keys/public-key.b64` into the constant:

```ts
export const LICENSE_PUBLIC_KEY_SPKI_BASE64 =
  'MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAE...';
```

Then rebuild:

```bash
npm run build
```

`tsup` minifies the bundle aggressively, but the public key is just a string
constant — it stays in the output exactly as written. There is nothing secret
about it; verification with the public key cannot forge new tokens.

> **Empty string = unlicensed-for-everyone.** When the constant is empty (the
> default for fresh checkouts), `validateLicense()` always returns
> `{ licensed: false, reason: 'no public key embedded in build' }`. This is the
> safe default during development.

---

## 3. Issue a license token

For each customer, run:

```bash
npm run license:sign -- \
  --licensee "Acme Corp" \
  --expires  2027-12-31
# or:
node scripts/sign-license.mjs --licensee "Acme Corp" --expires 2027-12-31
```

Options:

| Flag | Default | Meaning |
| --- | --- | --- |
| `--licensee <name>` | (required) | Human-readable owner; appears in logs. |
| `--id <uuid>` | random UUID | Stable identifier for the license. Use your own if you track licenses in a CRM. |
| `--expires <date \| ms>` | none (perpetual) | Accepts `YYYY-MM-DD`, any `Date.parse()`-compatible string, or epoch milliseconds. |
| `--audience <hostname>` | none (no origin restriction) | Repeatable. Allowed `location.hostname` values; see [Pinning a token to specific origins](#pinning-a-token-to-specific-origins). |
| `--key <path>` | `license-keys/private-key.b64` | Path to your private key. |

The script prints the token to **stdout** and progress/info to **stderr**, so
you can pipe it:

```bash
node scripts/sign-license.mjs --licensee "Acme Corp" --expires 2027-12-31 \
  > acme-corp.license
```

Send the resulting one-line string to the customer through whatever channel
you use (email, license portal, etc.). The token is not secret — anyone who
holds it can run the library in licensed mode, but they cannot forge new
tokens.

---

## Pinning a token to specific origins

Because a host application ships its license token as a literal string in its
JS bundle, any of its users can extract it with DevTools. That's the same
threat model as a JWT in a SPA — the token is a *bearer credential*, not a
secret.

To make a leaked token useless to anyone running it from a different web
app, bake the allowed hostnames into the signed payload at issue time:

```bash
npm run license:sign -- \
  --licensee "Acme Corp"      \
  --expires  2027-12-31       \
  --audience app.acme.com     \
  --audience "*.acme.dev"     \
  --audience localhost
```

Each `--audience` flag appends an entry. The list ends up inside the signed
payload, so customers can't edit it without invalidating the signature.

### Recipe: cover an entire domain (any origin)

The common ask is "one license for our whole domain — apex, `www`, and any
subdomain." Use a **single wildcard entry**:

```bash
npm run license:sign -- \
  --licensee "Acme Corp"  \
  --audience "*.acme.com"
```

That one entry licenses every origin on `acme.com`:

| Hostname | Licensed? |
| --- | --- |
| `acme.com` | yes (apex) |
| `www.acme.com` | yes |
| `app.acme.com` | yes |
| `staging.app.acme.com` | yes (nested subdomain) |
| `acme.dev` | no (different domain) |
| `evilacme.com` | no (not a subdomain) |

Quote the `*` in shells that glob (bash, zsh): `"*.acme.com"`.

If they also need other domains — preview environments on `*.acme.dev`,
local dev on `localhost`, etc. — append more `--audience` flags:

```bash
npm run license:sign -- \
  --licensee "Acme Corp"  \
  --audience "*.acme.com" \
  --audience "*.acme.dev" \
  --audience localhost
```

### Matching rules

In the browser, `validateLicense()` compares `location.hostname` (not the
full origin) against every entry, case-insensitively:

* **Exact match** — `app.acme.com` matches `app.acme.com` and nothing else.
* **Wildcard** — a leading `*.` matches the apex domain **and** every
  subdomain of it. `*.acme.dev` matches `acme.dev`, `app.acme.dev`, and
  `a.b.acme.dev`. Issue a single `*.domain.com` entry to cover
  `domain.com`, `www.domain.com`, and any other host on that domain.
* **Special hostnames** — `localhost` and `127.0.0.1` are not auto-allowed.
  Add them explicitly if the customer needs them for local dev.

When `audience` is **omitted** the token has no origin restriction (this is
the back-compat default — tokens you issued before adding the flag keep
working).

Verification failure surfaces in `getLicenseStatus()` as
`{ licensed: false, reason: 'audience mismatch', info }`. The pipeline then
falls into unlicensed mode (watermark + 30 s cap); nothing throws or crashes.

### What a customer typically asks for

One token, listing every hostname their app runs on:

* `*.acme.com` — production apex + every subdomain (`www.acme.com`,
  `app.acme.com`, ...).
* `*.acme.dev` — every preview / staging deployment.
* `localhost` — local dev (only if they ask).

If they later move to a new domain, reissue the token — you don't need to
rotate the keypair.

### Testing without a license

Unlicensed mode is fully functional — only `VideoExporter.export()` is
gated, and only with a visible watermark (transcoding) or a clear thrown
error (passthrough >30 s). That means customers can run their **entire**
test suite, including export tests, without holding a token at all:

* Decoding, audio mixing, frame composition, preview, etc. → identical in
  licensed and unlicensed modes.
* Short transcoded export tests → assert the watermark renders, or simply
  tolerate it.
* Long passthrough export tests → assert that `UnlicensedExportError` is
  thrown.

No token, no `localhost` in the audience, no special configuration needed.
Reserve real tokens for local development against the licensed UX and for
production.

---

## 4. Consume the license in a host app

The host application calls `configure()` once at startup, before any export:

```ts
import { configure } from '@videolab/core';

configure({
  logger: { /* ... */ },
  assetResolver: { /* ... */ },
  licenseKey: import.meta.env.VITE_VIDEOLAB_LICENSE_KEY, // or wherever you keep it
});
```

Verification is asynchronous (Web Crypto). The library kicks it off
immediately; until it resolves, the host is treated as unlicensed. The export
pipeline awaits verification internally, so end users never see a race.

For UI that wants the resolved status:

```ts
import { awaitLicenseReady, getLicenseStatus } from '@videolab/core';

// Synchronous snapshot — useful for re-renders.
const status = getLicenseStatus();
// { licensed: false, reason: 'no license key configured' }   (initial)

// Wait for verification:
const verified = await awaitLicenseReady();
if (verified.licensed) {
  console.log(`Licensed to ${verified.info?.licensee}`);
}
```

### Where to keep the token

* **Single-tenant desktop / Electron / web app**: bake it into the build via an
  env var (`VITE_*`, `NEXT_PUBLIC_*`, etc.) or read it from a config file
  bundled alongside the app.
* **Multi-tenant SaaS**: fetch the token from your backend after the user
  signs in, then call `configure()` once it's available.

Tokens are signed JSON, not secrets — but they identify the licensee, so treat
them with reasonable care (don't print them in public log streams).

---

## 5. Surface restrictions in your UI

The library is UI-agnostic, so the host owns the user-visible messaging. The
public API gives you everything you need:

```ts
import {
  awaitLicenseReady,
  UnlicensedExportError,
  UNLICENSED_PASSTHROUGH_LIMIT_MS,
} from '@videolab/core';

const status = await awaitLicenseReady();
if (!status.licensed) {
  // Show your "Unlicensed mode" tab in the export dialog, listing:
  //   • Passthrough exports limited to 30 seconds
  //     (UNLICENSED_PASSTHROUGH_LIMIT_MS / 1000)
  //   • Transcoded exports get a "Created with an unlicensed version of
  //     Videolab" watermark across the bottom of every frame
}

try {
  const blob = await exporter.export();
} catch (err) {
  if (err instanceof UnlicensedExportError) {
    // err.restriction === 'passthrough-duration-limit'
    // err.details === { limitMs, actualMs }
    showLicenseUpsell(err);
  } else {
    throw err;
  }
}
```

To decide *up front* whether a particular project will hit the watermark, use
the existing `VideoProcessingInfo.willTranscode` flag returned by
`estimateProcessingTime()` / your processing estimator:

* `willTranscode === false` and duration ≤ 30 s → unlicensed export will be
  clean.
* `willTranscode === false` and duration > 30 s → export will throw; offer to
  trim or upsell.
* `willTranscode === true` → export will succeed but carry the text watermark.

---

## Crypto details

| Property | Value |
| --- | --- |
| Algorithm | ECDSA |
| Curve | NIST P-256 (`prime256v1` / `secp256r1`) |
| Hash | SHA-256 |
| Signature encoding | Raw `r \|\| s`, 64 bytes (IEEE P1363) |
| Public key encoding | SPKI DER, base64 |
| Private key encoding | PKCS8 DER, base64 |
| Token transport encoding | base64url of `payload` and `signature`, joined by `.` |
| Verifier | `crypto.subtle.verify` (browser Web Crypto) |
| Signer | `node:crypto` with `dsaEncoding: 'ieee-p1363'` |

ECDSA P-256 is supported by **every** browser that supports Web Crypto, and by
Node ≥ 14. No polyfill is required.

The verifier rejects:

* malformed tokens (no `.`, bad base64),
* malformed payloads (missing required fields, non-JSON),
* invalid signatures (wrong key, tampered payload),
* expired payloads (`expires < Date.now()`),
* audience mismatches (`audience` field present but `location.hostname`
  doesn't match any entry).

In each case the rejection reason is recorded in
`getLicenseStatus().reason` and emitted through the host logger.

---

## Threat model and limitations

**What this protects against:**

* Casual users running the library without paying — they see a permanent,
  obvious watermark and a hard 30-second cap.
* Token forgery — without the private key, attackers cannot mint tokens that
  the embedded public key will verify.
* Tampering — flipping any byte of the payload invalidates the signature.
* **Token reuse on a different app.** When a token is issued with
  `--audience`, copying it out of one customer's DevTools and pasting it
  into a different web app fails the hostname check.

**What this does *not* protect against:**

* **Source-code attackers.** The library ships as JavaScript. A motivated user
  can fork the library, delete the gate (including the audience check), and
  rebuild. Code obfuscation (tsup + terser, already on) slows this down but
  does not prevent it.
* **Token sharing within the allowed audience.** Anyone with the token who
  serves their app from a matching hostname runs in licensed mode. Use
  narrow `--audience` entries (specific subdomains, not bare `*.com`) to
  limit the blast radius.
* **Offline revocation.** There is no CRL or online check. Use short
  `--expires` values for high-risk distributions, or rotate the public key
  and reissue.

If you need stronger protection, the usual next steps are: server-side
licensing checks (call home), hardware-bound tokens, or moving the gated
operations behind an API.

---

## File map

| Path | Purpose |
| --- | --- |
| [src/license/publicKey.ts](../src/license/publicKey.ts) | Embedded public key constant. Edit and rebuild to enable verification. |
| [src/license/licenseValidator.ts](../src/license/licenseValidator.ts) | `validateLicense(token)` — Web Crypto ECDSA verify, expiry check, and `location.hostname` audience check. |
| [src/license/index.ts](../src/license/index.ts) | Barrel re-exports for the license module. |
| [src/configure.ts](../src/configure.ts) | `configure({ licenseKey })`, `getLicenseStatus()`, `awaitLicenseReady()`. |
| [src/export/videoExporter.ts](../src/export/videoExporter.ts) | Export gate: 30 s cap for passthrough, watermark flag for transcoding, `UnlicensedExportError`, `UNLICENSED_PASSTHROUGH_LIMIT_MS`. |
| [src/frames/unlicensedWatermark.ts](../src/frames/unlicensedWatermark.ts) | `drawUnlicensedTextWatermark(ctx, w, h)` — bright yellow text along the bottom of the frame. |
| [src/frames/frameCompositor.ts](../src/frames/frameCompositor.ts) | Calls the text watermark when its `unlicensedWatermark` parameter is `true`. |
| [src/frames/processors/frameProcessor.ts](../src/frames/processors/frameProcessor.ts) | Threads the `unlicensedWatermark` flag through every compositing call site (composited frames, plain transcoded frames, black frames, title frames). |
| [scripts/generate-keypair.mjs](../scripts/generate-keypair.mjs) | One-time keypair generation. `npm run license:keygen`. |
| [scripts/sign-license.mjs](../scripts/sign-license.mjs) | Per-customer token signing. `npm run license:sign -- --licensee "..."`. |
| [.gitignore](../.gitignore) | Excludes `license-keys/`. |

---

## Quick checklist for a new release

When you cut a release that should ship licensing:

1. [ ] Keypair generated and `private-key.b64` stored somewhere safe (not in the repo).
2. [ ] `LICENSE_PUBLIC_KEY_SPKI_BASE64` in `src/license/publicKey.ts` is **not empty**.
3. [ ] `npm run typecheck` and `npm run build` both pass.
4. [ ] Smoke-test a token: sign one with `npm run license:sign` and verify
       `getLicenseStatus().licensed === true` in a host app.
5. [ ] Smoke-test the gate: omit the token and confirm the watermark appears
       on a transcoded export and that a >30 s passthrough export throws
       `UnlicensedExportError`.
