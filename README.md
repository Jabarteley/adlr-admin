# Tuora Admin

Internal admin dashboard for Tuora staff — not customer-facing. Built with
Vite, React, TypeScript, and Supabase JS, talking to the same Supabase
project as `new/ADLr-Backend` and `ADLr` (the mobile app).

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Pages

- `DashboardPage` — top-level overview.
- `UsersPage` / `UserDetailPage` — account lookup and management.
- `NetworksPage` / `NetworkDetailPage` — care network inspection.
- `AdminsPage` — manage who has admin access.
- `AlertsPage` — alert/escalation visibility.
- `AuditLogPage` — audit trail.
- `ConsentPage` — consent record review.
- `PilotApplicationsPage` — US Family Pilot applicant list/status, backing
  `pilot_applications` (see `new/ADLr-Backend/docs/kosi-pilot-tracking-integration.md`
  for the pilot's full tracking plan).
- `NewsletterPage` / `WaitlistPage` — marketing signups.
- `SystemHealthPage` — backend/service health at a glance.
- `LoginPage` — gated by `ProtectedRoute`/`AuthContext`.

No automated test suite exists in this repo today.
