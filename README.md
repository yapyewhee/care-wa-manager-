# CARE WA Manager

A private, single-admin dashboard for maintaining an inventory of WhatsApp accounts and recording routine account-health checks.

## Scope

- Manage account labels and masked identifiers (do not store passwords, QR payloads, session cookies, or authentication tokens).
- Manually record connection state and last-checked time.
- Daily maintenance checklist and reminder notes.
- Account history and exportable backup.

## Important limitations

This project does not log in to, automate, or simulate activity on WhatsApp accounts. A normal WhatsApp phone QR code does not provide a supported general-purpose API for remotely monitoring 50+ accounts. Connection status in this dashboard is manually recorded unless a documented, authorized integration is added.

## Deployment status

Initial repository setup. Supabase authentication, database schema, and hosting configuration must be configured before the app is production-ready.
