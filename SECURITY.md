# Security baseline and production checklist

## Implemented in this starter

- Password hashing with bcrypt.
- JWT authentication with expiration.
- User identity derived only from the verified token.
- Parameterized SQL queries.
- Zod request validation.
- Helmet security headers.
- CORS allowlist configuration.
- Login/registration rate limiting.
- General API rate limiting.
- Request body size limit.
- Per-user ownership filters on all user data queries.
- No public evidence URLs or file-upload endpoint.
- No collection of social-media passwords.

## Required before real-world launch

1. **HTTPS only:** terminate TLS at a trusted load balancer/reverse proxy. Set `NODE_ENV=production`.
2. **Secrets:** use a managed secret store. Rotate JWT secrets and database credentials. Never commit `.env`.
3. **JWT hardening:** consider short-lived access tokens plus rotating, hashed refresh tokens; revoke sessions on password reset and account deletion.
4. **Password policy:** consider breached-password screening and a secure password reset flow. Never email passwords.
5. **MFA:** add optional authenticator-app or passkey support.
6. **Evidence storage:** use private object storage, server-side encryption with KMS, malware scanning, MIME sniffing, size limits, random object keys, signed short-lived URLs, and access audit logs.
7. **Encryption:** use encrypted managed PostgreSQL volumes and encrypted backups. Consider field-level encryption for particularly sensitive notes.
8. **Retention:** implement user-controlled retention, deletion workflows, backup expiry, and legal-hold procedures where appropriate.
9. **Abuse prevention:** rate-limit profile creation and reports; add account suspension, moderation, and appeal workflows. Do not let users use the product to coordinate harassment.
10. **Audit:** log security events without logging passwords, tokens, private incident notes, or evidence contents.
11. **Monitoring:** alert on credential stuffing, unusual export activity, authorization failures, and service errors.
12. **Testing:** add automated unit/integration tests, dependency scanning, SAST, DAST, and an independent penetration test.
13. **Privacy:** complete a privacy impact assessment and threat model, especially before serving minors.
14. **Incident response:** establish a breach response plan, on-call owner, backup restoration drills, and user notification process.

## Product safety controls

- Profiles are user-entered bookmarks, not verified identities.
- Never infer that two accounts belong to the same person. A user may manually record a public profile URL, but the app must label it unverified.
- No public lookup, scraping, facial recognition, cross-platform identity matching, or background surveillance in this MVP.
- Reports are drafts. The user reviews and submits them through the relevant platform.
- Never auto-block, auto-report, message, expose, or retaliate against another person.
- Provide clear deletion and export controls before launch.
- Design child-facing experiences with age-appropriate safeguards and no public discovery.

## Threat model (initial)

| Threat | Baseline mitigation |
|---|---|
| Account takeover | bcrypt, rate limits, short JWT expiry; add MFA and refresh-token rotation |
| Cross-user data access | ownership-scoped SQL; add authorization tests |
| SQL injection | parameterized queries |
| Malicious content | render user text as text; validate URLs and input sizes |
| Leaked evidence | no file uploads in MVP; private storage required later |
| Token theft | HTTPS, secure device storage, short expiry; add revocation |
| Harassment misuse | no contact/targeting tools; abuse reporting and moderation needed |
