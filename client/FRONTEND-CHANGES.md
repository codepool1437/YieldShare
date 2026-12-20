# YieldShare authentication frontend refresh

## Installation
Merge the contents of this client directory into your existing client directory, preserving your real .env and any local configuration. No backend changes or added dependencies.

Run `npm ci`, `npm run build`, then `npm run dev` from client/. The API base defaults to http://localhost:5000/api. Use VITE_API_URL in client/.env to override it.

## Changed source files
- src/pages/LoginPage.tsx, RegisterPage.tsx: responsive authentication forms, field validation and password visibility.
- src/pages/DashboardPage.tsx: account overview without fabricated metrics or nonfunctional marketplace controls.
- src/components/AuthLayout.tsx, Brand.tsx, FormField.tsx, AuthFeedback.tsx, DashboardLayout.tsx: reusable UI and layouts.
- src/components/ProtectedRoute.tsx: shared session loading.
- src/contexts/AuthContext.tsx, src/utils/session.ts: coordinated session restore, cleanup, cancellation, and memory fallback.
- src/services/api.ts, auth.service.ts: request timeout, runtime response validation, and selective 401 handling.
- src/utils/authValidation.ts: shared field checks.
- src/index.css: accessible responsive styles and consistent branding.
- .env.example: documented API base.
- public/harvest.jpg: photo reused from the supplied Farmezy project; verify usage rights or replace before public distribution.

## Verification
Production build passed in the review workspace. Browser-based verification could not run because the Chromium executable was unavailable. The real backend/database was not supplied; the existing API routes and response structure are preserved from the original client but compatibility should be checked locally.

With backend and frontend running, verify login, registration, invalid credentials, password visibility, session refresh, expired token, logout, protected route guard and mobile layout. Check that API calls use the correct VITE_API_URL and that the server allows the actual Vite origin.

MVP limitations: sessionStorage tokens are accessible to JavaScript; marketplace and exchange features are not implemented in this frontend version. Transient restoration failures require sign-in again.
