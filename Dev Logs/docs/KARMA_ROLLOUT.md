# Contributor Credits and guest reviews

**Status · 1 December 2026.** Implemented in the v2 checkout and tested against a disposable PostgreSQL instance. The hosted Google provider and new tables/functions must be activated and tested in staging before an account rollout. Guest reviews work independently of those migrations.

For provider settings, the exact migration order and a two-student test, see [local account testing](LOCAL_ACCOUNT_TESTING.md).

## Scoring decision

Each helpful review vote contributes +1 Credit and each unhelpful review vote contributes −0.5. On an approved resource the corresponding weights are +2 and −1. A review with four helpful votes and one unhelpful vote earns 3.5 Credits. A resource with two helpful votes adds 4, for a total of 7.5. Totals can be negative.

A repeated vote keeps the same score. Switching a resource vote from like to dislike changes the author's score by −3. Removing a review like changes it by −1. Pending, rejected and deleted contributions contribute zero. A moderator’s changes to approval or the stored totals are reflected on the next read. Weighted resource points on My account already include the multiplier.

## Implementation checklist

- [x] Accept a guest review through the normal form and JSON endpoint. Keep custom guest bylines, Anonymous Student, optional verification, optional email copies and moderation.
- [x] Keep account-required voting. Verify optional credentials at submission time. An expired or malformed supplied credential returns 401, preserving the distinction between a signed-in attempt and a deliberate guest post.
- [x] Reuse private review ownership. Add private resource ownership for authenticated file and Drive submissions. Anonymous public attribution can still earn private credit when signed in.
- [x] Insert each signed-in contribution and its private owner link in one database transaction. Trust the authenticated user ID returned by Supabase. Guest names, email addresses and previously uploaded files do not prove ownership.
- [x] Calculate scores directly from approved rows and their existing counters. Avoid a second counter that could drift after vote changes or moderation. Limit the score RPC to the current account.
- [x] Add review points, weighted resource points and total Credits to My account, with loading, zero and failure states.
- [x] Add a repeatable database regression check covering two users, guest and legacy posts, access control, failed owner inserts, duplicate votes, changes of vote, removal, negative totals, approval changes and deletion. Run `npm run test:karma`.
- [ ] Apply the migrations to staging and enable the Google OAuth client and redirect URLs there.
- [ ] Run the two-account staging walkthrough below using actual logins, including a real test file and an approved Drive link. Confirm R2 access and Resend delivery with staging credentials.
- [x] Reviews and resource submissions accept guests. Accounts add private history, saves, Credits and voting.
- [ ] Review the Netlify preview and production migration plan before release.

## Changes to carry forward

| Component | Responsibility |
| --- | --- |
| [Account migration](../../supabase/migrations/20261130_night_desk_accounts.sql) | Profiles, private review owners, atomic signed-in review insertion and private review history. |
| [Vote migration](../../supabase/migrations/20261130000100_account_votes.sql) | One active vote per account per review/resource, including retry and switch behaviour. |
| [Karma migration](../../supabase/migrations/20261201000100_contributor_karma.sql) | Resource owners, service-role-only resource insertion and `my_karma()`. Apply after the account migration and vote migration. |
| [Credits weighting migration](../../supabase/migrations/20261201000300_half_weight_unhelpful_credits.sql) | Recalculates Credits on read with half-weight unhelpful votes and fractional totals. |
| [Credential handling](../../lib/submission-owner.ts) | A request with no Authorization header is a guest request. A bearer credential is verified before any owned write. |
| [Review handler](../../app/api/reviews/submit/route.ts) and [resource handler](../../app/api/resources/submit/route.ts) | Maintain the existing request bodies, success responses and pending status. Signed-in clients attach Authorization. |
| [Account display](../../components/nightdesk/AccountCredits.tsx) | Read the current account’s score on mount and window focus. Retry after a transient error. |
| [Regression check](../../scripts/test-karma.mjs) | Executes the actual migrations against local PostgreSQL fixtures. No production connection. |

## Staging walkthrough

1. Publish a guest review under a custom name. Create an account with a similar handle. Verify that the guest review remains public after approval and earns neither account credit nor a private history entry.
2. As student A, submit an anonymous review, a file and a Drive link. Check they are pending. Approve the review and the test file. Verify the public byline and private ownership separately.
3. As student B, like both approved items. Student A should see 1 review point, 2 resource points and 3 total. Refresh and repeat the likes. The total should remain 3.
4. Switch the file vote to dislike. Student A should see 0 total. Student B should see their own score. Remove approval from the file and verify student A’s total returns to 1.
5. Confirm invalid credentials fail before writes, the old resources remain available by their original URLs, and a signed-in review returns to My reviews with its moderation status.

See the [full v2 site roadmap](V2_SITE_ROADMAP.md) for the surrounding navigation and API contracts.
