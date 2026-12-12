# CARE WA MANAGER

Minimal personal dashboard for a single administrator to register 50+ WhatsApp accounts, manually record account-health checks, manage daily device-care tasks, view a maintenance history, and export a JSON backup.

## Current version

- Account register with search and status filters.
- Manual status values: normal, needs check, offline.
- Daily checklist and browser notification reminder.
- Maintenance history and JSON export.
- Current app storage is this browser's local storage. It is not yet synchronized to Supabase.
- Supabase owner-scoped schema is included in `supabase/schema.sql` for the next integration step.

## Important limitations

This app does not connect to WhatsApp accounts or inspect their live session state. The status is entered manually by the administrator. It does not send messages, simulate conversations, generate artificial engagement, or bypass platform limits. Browser reminders only run while the app is open and browser notifications are permitted.

Do not store WhatsApp passwords, QR contents, authentication tokens, session cookies, or Supabase service-role keys in this app or repository.

## Deploy

Import this repository into Vercel. Framework preset: Next.js. Build command: `npm run build`. No environment variables are required for this local-storage-only starter version.

## Supabase integration

The SQL file is a starter schema, not an activated integration. Review it and apply it only to a dedicated or intentionally isolated Supabase project. Cloud sync and authentication must be implemented and tested before relying on it for durable cross-device storage.
