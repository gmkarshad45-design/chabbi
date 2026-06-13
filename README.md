# CampusBallot

CampusBallot is a reusable, multi-college SaaS web application for secure college elections, student-union elections, club elections, class-leader elections, and campus events.

## What is included

- Next.js + TypeScript full-stack application shell.
- PostgreSQL schema through Prisma with strict tenant-scoped models for tenants, staff roles, elections, settings, positions, candidates, assets, voter authorisations, ballot sessions, encrypted ballots, trustees, approvals, final results, branding, translations, data retention, and tamper-evident audit events.
- Mobile ballot, supervised kiosk, admin dashboard, and live counting ceremony routes.
- Election-specific public-key ballot sealing helpers that do not store readable candidate IDs in `EncryptedBallot`.
- Result access guard that returns turnout only before official reveal time and trustee unlock.
- English and Hindi UI message seed with tenant translation extension points.
- Demo seed data for a demo college, one election, four positions, three candidates per position, placeholder assets, and demo voter codes.

## Local development

1. Copy `.env.example` to `.env` and set `DATABASE_URL`, `NEXTAUTH_SECRET`, object storage, and audit HMAC values.
2. Install dependencies with `npm install`.
3. Start PostgreSQL and create the database.
4. Run `npm run db:migrate`.
5. Run `npm run db:seed`.
6. Run `npm run dev` and open `http://localhost:3000`.

## Security checklist

- Keep private election decryption keys outside the normal application server until result publication.
- Require trustee approval for counting unlock; default is two out of three approvals.
- Never join voter identity to encrypted ballot selections.
- Show only turnout before the configured result publication time.
- Use HTTPS, HTTP-only SameSite cookies, MFA for sensitive roles, rate limiting, CSRF protection, strict CSP, secure upload validation, minimal PII logs, masked IP addresses, and retention policies.
- Do not place secret keys or database credentials in frontend code.
- Do not claim the product is unhackable; use the security review status field.

## Tests

Run `npm test` for security and voting-control unit tests covering duplicate voting, expired codes, early or late voting, early result blocking, trustee approval thresholds, modified ballot payloads, modified audit chains, deterministic replay, and invalid uploads.

## Deployment

Deploy the Next.js application behind a TLS-terminating reverse proxy or managed platform. Use managed PostgreSQL with automated backups, object storage for uploads, secret management for application secrets, and a separate trustee-key custody process for private election keys.
