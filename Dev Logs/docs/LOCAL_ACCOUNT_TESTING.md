# Test Google accounts, Credits and My saves before Netlify

Run Next.js on your Mac and point it at a separate hosted Supabase staging project. These instructions use `http://localhost:4318` so the existing preview on port 4317 can stay open. Use the same browser origin throughout sign-in. The app keeps the PKCE verifier and your selected destination in that browser.

## Prepare the database

Start with the existing RateMyUnits database structure in staging, including the universities, units, reviews and resources tables, their normal grants and moderation fields. Seed at least one supported campus and a matching unit from the app catalogue. The six files below extend that schema. A new empty Supabase project needs the baseline first. The accounts and voting migrations change permissions used by older clients, so select your staging project before running SQL.

In the staging project's SQL Editor, run each pending file in its own query and wait for success before continuing. The numeric prefix of the first file is shorter than the others. Use the order in this table.

| Order | SQL file | Adds |
| --- | --- | --- |
| 1 | [20261130_night_desk_accounts.sql](../../supabase/migrations/20261130_night_desk_accounts.sql) | Student profiles, unique usernames, review ownership and My reviews |
| 2 | [20261130000100_account_votes.sql](../../supabase/migrations/20261130000100_account_votes.sql) | One vote per signed-in account and contribution |
| 3 | [20261201000100_contributor_karma.sql](../../supabase/migrations/20261201000100_contributor_karma.sql) | Resource ownership and the initial private Credits calculation |
| 4 | [20261201000200_saved_resources.sql](../../supabase/migrations/20261201000200_saved_resources.sql) | Private resource bookmarks |
| 5 | [20261201000300_half_weight_unhelpful_credits.sql](../../supabase/migrations/20261201000300_half_weight_unhelpful_credits.sql) | Fractional Credits and half-weight unhelpful votes |
| 6 | [20261201000400_saved_units.sql](../../supabase/migrations/20261201000400_saved_units.sql) | Private unit bookmarks, alongside existing resource bookmarks in My saves |
| 7 | [20261202000100_public_column_grants.sql](../../supabase/migrations/20261202000100_public_column_grants.sql) | Hides review_code, verification and moderation fields and submitter_email from the public Data API |
| 8 | [20261202000200_public_credits_and_extra_universities.sql](../../supabase/migrations/20261202000200_public_credits_and_extra_universities.sql) | Public author Credits on reviews (anonymous reviews show a rounded tier) and optional extra universities on profiles |
| 9 | [20261202000300_guest_votes.sql](../../supabase/migrations/20261202000300_guest_votes.sql) | Guest helpful votes, one per hashed IP |
| 10 | [20261203000100_exact_overall_rating.sql](../../supabase/migrations/20261203000100_exact_overall_rating.sql) | Stores the exact overall score instead of rounding to the half star |
| 11 | [20261203000200_stored_statistics.sql](../../supabase/migrations/20261203000200_stored_statistics.sql) | Stored review and resource totals per unit and per university, kept current by triggers. Check: `select * from university_stats;` |
| 12 | [20261203000300_vote_search_path.sql](../../supabase/migrations/20261203000300_vote_search_path.sql) | Vote functions use `search_path = public, pg_temp` so legacy triggers on reviews/resources no longer break votes. Check: `select proname, proconfig from pg_proc where proname in ('account_vote','guest_vote');` |
| 13 | [20261203000400_username_changes.sql](../../supabase/migrations/20261203000400_username_changes.sql) | Username changes at most once every 14 days (trigger), `username_available()` for the live check, owned named bylines follow. Check: `select username, username_changed_at from student_profiles limit 5;` |
| 14 | [20261204000100_approval_credits.sql](../../supabase/migrations/20261204000100_approval_credits.sql) | +5 Credits per approved review, +10 per approved resource, `my_contribution_counts()` for My account |

If the first four are applied, run steps 5 and 6. If the first five are applied, run step 6. Step 5 recalculates balances from vote counts on the next read. To check an unfamiliar staging database, this read-only query shows a representative object from each step. A null value means that object is absent. The Credits function returns `bigint` columns after step 3 and `numeric` columns after step 5.

```sql
select
  to_regclass('public.student_profiles') as profiles,
  to_regprocedure('public.account_vote(text,uuid,text)') as voting,
  to_regprocedure('public.my_karma()') as credits,
  to_regprocedure('public.my_saved_resources()') as resource_bookmarks,
  to_regprocedure('public.my_saved_units()') as unit_bookmarks,
  pg_get_function_result(to_regprocedure('public.my_karma()')) as credits_result;
```

## Connect Google to Supabase Auth

1. In your staging Supabase dashboard, open **Authentication → Sign In / Providers → Google**. Copy the callback URL displayed there. For a standard hosted project it is `https://<staging-project-ref>.supabase.co/auth/v1/callback`. [Google provider settings](https://supabase.com/dashboard/project/_/auth/providers?provider=Google)
2. In Google Cloud, open **Google Auth Platform**. Set up Branding and Audience for the test app. For external testing, list the Google accounts you plan to use under Test users. In Data Access use the sign-in scopes for OpenID, email and profile. [Supabase’s Google setup guide](https://supabase.com/docs/guides/auth/social-sign-in/auth-google)
3. In **Clients**, create a **Web application** client. Set its authorized JavaScript origin to `http://localhost:4318` and its authorized redirect URI to the **Supabase callback URL** from step 1. Copy the client ID and secret. [Google OAuth clients](https://console.cloud.google.com/auth/clients)
4. Back in the staging Supabase Google provider, enable Google, enter that client ID and secret, and save. Check that new user sign-ups are allowed for first-time students. The Google secret belongs in the provider settings. The browser uses the project's public Supabase key.
5. In **Authentication → URL Configuration**, add `http://localhost:4318/account` to **Redirect URLs**. You can use `http://localhost:4318` as the Site URL of a dedicated local-testing project. Google returns to Supabase, then Supabase returns to the app's `/account` page. That page handles both sign-in and first-time profile setup. [Supabase redirect settings](https://supabase.com/docs/guides/auth/redirect-urls)

## Run the app on your Mac

In the **RateMyUnits v2** folder, create or edit the ignored file `.env.development.local` with these three keys from the same staging project. The development override lets the existing production-mode preview keep its configuration.

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://<staging-project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<staging public key>
SUPABASE_SERVICE_ROLE_KEY=<staging server-only key>
```

Run `npm run dev -- --hostname localhost --port 4318` in that folder. Restart the dev server after editing the environment file. For a test covering just accounts, Credits and bookmarks, use a Google Drive link for a study resource and leave email copies and optional verification off. [Open the account creation page](http://localhost:4318/account/create)

## Test with two accounts

1. Use **Continue with Google** as student A. Choose a unique username and one university. Verify that My Uni opens that campus. Submit a review and a Drive resource while signed in. Try publishing the review as Anonymous Student and confirm that it still appears in My reviews.
2. In staging, approve the test review (`reviews.status = 'approved'`) and resource (`resources.is_approved = true`) using their individual IDs. Open a separate browser profile or private window as student B.
3. As B, mark both contributions helpful. Refresh A’s My account page. A should see **1 review Credit + 2 resource Credits = 3**. Switch the review vote to unhelpful and refresh A’s page. The total should be **1.5**. Switch the resource vote to unhelpful as well. The total should be **−1.5**. B’s own balance should stay at zero if they have no contributions.
4. As B, save both the unit and an individual approved resource. Reload My saves, open each item, then toggle off its bookmark. Verify that A’s list stays private and independent and that saving has no effect on Credits. Check that each account’s Member since date matches its own Supabase Auth creation date.
5. Sign out. Select My saves in the sidebar and sign back in. After profile setup or sign-in you should return to that list.

You can also run `npm run test:karma` entirely on your Mac. It uses disposable PostgreSQL and covers scoring, approvals, ownership and bookmarks, including upgrading a database with votes already recorded. Google consent and the real browser callback are covered by the two-account walkthrough.

If you run Supabase Auth itself locally, restore the same baseline and apply the pending migrations to that local database. Set the local Auth site URL and redirect allowlist to the app URLs above. Configure the Google client under `[auth.external.google]` in the local Supabase config, register the local Auth callback (normally `http://127.0.0.1:54321/auth/v1/callback`) with Google, and use that stack’s URL and keys in the development environment. This checkout contains the feature migrations but no complete local Supabase configuration or baseline dump. [Local Google provider configuration](https://supabase.com/docs/guides/auth/social-sign-in/auth-google)

## How the existing schema fits

The public Data API checked on 1 December 2026 exposed the universities, units, reviews and resources fields used here, including every review and resource column named by the signed-in insertion functions. All 491 unit codes in the three visible campus catalogues matched a hosted row by university and code. The public API did not expose student_profiles. This check covers the app-facing schema. Inspect the actual constraints, policies, triggers and grants in staging when applying the migrations.

| Feature | Data source and visibility |
| --- | --- |
| Member since and profile | Supabase Auth supplies the signed-in user's ID and creation timestamp. Their private student_profiles row stores the username and selected university. The account page formats the registration date in Australian day/month/year order. |
| Reviews and resources | Guest submissions use the existing endpoints and moderation fields. Reviews begin pending and resources begin unapproved. Both forms offer Skip Verification. Approval by the team is required before public display. |
| My reviews and Credits | When signed in, a private ownership row links the new submission to the Auth user ID. Credits use votes received on approved, owned contributions. A matching email or byline never assigns an old or guest review to a new account. |
| My saves | Unit bookmarks reference units.id, resolved by campus and canonical unit code. Resource bookmarks reference resources.id. Both are private and queried for the current signed-in user. Removing a saved item only removes its bookmark. |

The user ID and approval state serve different purposes. The former limits private account queries to their owner, while the latter controls whether a submission appears publicly. Signing up adds no ownership to legacy content.
