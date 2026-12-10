# Private Plantag observation pilot

This branch is a test only. The endpoint returns 404 unless PLANTAG_OBSERVATIONS_PILOT is explicitly set to 1. It sends no notifications. Do not enable it in Production or apply the migration to the existing Cloudflare database just to run this test.

## Reproduce the local test

From cgm-client-portal-dev, use Node.js 22.13+ and run:

    node test/plantag-observations.mjs

The test creates a disposable in-memory SQLite database using the portal schema and the Plantag migration. It runs the real portal password login, signed session verification and observation handler; the D1 binding is adapted to local SQLite. Dummy credentials are generated for the run, never committed. Separate browser sessions were also tested locally using those handlers.

## Preview activation (not yet performed)

1. Select a dedicated dummy-only preview D1 binding and apply db/plantag-observations-pilot.sql to it. Verify it is not the live client database.
2. Seed two test-only households using generated credentials, two gardens, and the two sample tag codes. Never commit credentials or customer data.
3. Enable PLANTAG_OBSERVATIONS_PILOT in that isolated preview only; retain the existing preview session secret. No new secret is required for the diary.
4. Check private access, same-household history after a second login, denied cross-household access, and read-only offboarding. Do not give public clients the staged private diary link before verification.

The public QR care page still works independently. In this pilot former maintenance households may read their own history but may not write. The production retention policy and former-client read access are separate decisions.
