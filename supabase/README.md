# MeetSphere Supabase Setup

This folder contains the local SQL foundation for the new personal Supabase project.

Do not run these files against any company or connected Supabase account. Create a separate personal Supabase project and apply the files manually in order.

## Manual Project Setup

1. Create a new Supabase project named `meetsphere` from your personal Supabase account.
2. In Authentication settings, enable Email/Password auth and require email confirmation for production.
3. Create a Google Web OAuth client, enable the Google provider, and configure only `openid`, email, and profile scopes.
4. Add `http://localhost:5173` and the future Vercel origins to Supabase Auth redirect URLs and Google authorized JavaScript origins.
5. Set the local site URL to `http://localhost:5173`.
6. Open the SQL Editor in your personal project.
7. Run the migration files in this order:
   - `migrations/20260708000100_initial_schema.sql`
   - `migrations/20260708000200_avatar_storage.sql`
   - `migrations/20260712181403_production_product_foundation.sql`
   - `migrations/20260712192826_connection_pagination_indexes.sql`
   - `migrations/20260712203158_grant_service_role_languages.sql`
   - `migrations/20260714000100_discovery_rpc.sql`
   - `migrations/20260714000200_harden_domain_boundaries.sql`
8. Run `seed.sql` to insert the supported language list.
9. Run `manual-verification.sql` to confirm tables, policies, Realtime publication, the avatar bucket, and language seed data.
10. Copy credentials into local env files:
   - Frontend uses only `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.
   - Backend uses `SUPABASE_URL` and `SUPABASE_SECRET_KEY`.
   - Never put the secret/service-role key in frontend env variables.

## Create the First Admin

After registering your own account, use the SQL Editor in the personal project and replace the email below:

```sql
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
where email = 'your-personal-email@example.com';
```

Sign out and sign in again so the refreshed JWT contains the admin role. Never put authorization roles in `raw_user_meta_data`.

## Optional CLI Workflow

The CLI can be used later only with your personal project:

```bash
supabase init
supabase link --project-ref YOUR_PERSONAL_PROJECT_REF
supabase db push
```

Do not authenticate or link the company Supabase account for this project.

## Security Notes

- All public-schema app tables enable Row Level Security.
- Data API grants and RLS policies are defined together.
- Auth decisions use `auth.uid()`, not user-editable metadata.
- Storage policies restrict avatar writes to each user's own folder.
- Practice notes are private to their author; session rows are limited to participants.
- Admin RLS checks use `app_metadata`, while privileged moderation writes remain in the BFF.
- Moderation actions retain their reason and timestamp after related account deletion while deleted identities are anonymized.
- New tables have explicit Data API grants because new Supabase projects may not expose SQL-created tables automatically.
- The discovery function is invoker-security and executable only by `service_role`; browsers cannot call it directly.
- Server-only secrets belong only in backend deployment settings.
