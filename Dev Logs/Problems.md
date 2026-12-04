# Open problems · updated 5 December 2026

## Reported by the owner
| # | Problem | State |
| --- | --- | --- |
| 1 | Asked to sign in again in the same browser | Changed locally, not tested with a real account. If it still happens, record the browser, address and how long since the last visit. Safari can clear site storage after 7 days without a visit. |
| 2 | Home totals cut off at 100% zoom on a MacBook | **Live** (b169a2b). An anchor ad can still cover them. |
| 3 | Desktop heroes with statistics should fit one screen at any normal zoom | **Live** (b169a2b) for home, university and degree pages. |

## Security
| # | Problem |
| --- | --- |
| 4 | A Resend email key is in the public repository's history. Resend deleted it (4 Dec). **5 Dec: removed from local history, waiting on a force push.** A new key still has to be added to Netlify. |
| 5 | `/api/send-review-copy` let anyone choose the recipient and inject HTML. **Live** (b169a2b); the old address returns 404. |
| 6 | No rate limiting on review, resource or contact submissions. **5 Dec: added locally, not pushed.** Needs migration 15; until then each server keeps its own count. |

## Search visibility (confirmed on the live site)
| # | Problem |
| --- | --- |
| 7 | `/about`, `/explore`, `/search`, `/faq`, `/contact`, `/work-with-us`, `/privacy`, `/terms`, `/guidelines`, `/how-we-score` declare the home page as their canonical address. Several also reuse the home page title. **Live** (b169a2b). |
| 8 | `public/robots.txt` overrides `app/robots.ts`, so the sitemap is not listed. **Live** (b169a2b). |

## Cleanup
| # | Problem |
| --- | --- |
| 9 | Review-copy email promised a raffle draw that doesn't exist. **5 Dec: removed locally, not pushed** (also from the confirmation page and the resource form's "giveaways, prizes" line). |
| 10 | Review submission called a deleted admin route when a unit was missing. **5 Dec: fixed locally, not pushed**; it now returns a plain 404 asking the student to request the unit. |
| 11 | Leftover files `page.tsx.CORRUPT`, `units-data.ts.backup`. **5 Dec: deleted locally, not pushed.** |
| 12 | The page-view tracker recorded nothing. **5 Dec: removed locally, not pushed** (Google Analytics and Umami already count views; it also stored IP addresses). |
| 13 | A personal email address is written into the public contact route. **Owner: fine as it is.** |

## Found in the 4 December walkthrough
| # | Problem |
| --- | --- |
| 14 | **Broken links, also on the live site.** The Degree link on 40 USYD unit pages leads to a missing page: Medicine and Health (20), Arts and Social Sciences (14), Architecture, Design and Planning (6). `UnitPageClient.tsx` built the address from the faculty name instead of using the degree's slug. **Live** (b169a2b). |
| 15 | Resource upload: the file picker offers PDF and Office files only, but the server also accepts JPG and PNG. **Live** (b169a2b). |
| 16 | FAQ question buttons do not announce open or closed to screen readers (no `aria-expanded`). **Live** (b169a2b). |
| 17 | Review form: "Email copy" shows as complete before it has been touched. **Live** (b169a2b). |

## Owner to-dos from earlier notes (may already be done)
- Delete the test reviews and test resource.
- Confirm the contact form test message arrived.
- Verify the domain in Resend and set `RESEND_FROM` (after problem 5).
- Try voting, username change and saving a unit while signed in on the live site.
- Walk through with two Google accounts.
- AdSense: remove ads from `/account/*`.
- Copy the `.env` files privately to this Mac.
- Migration 14: run by the owner (4 Dec); confirm Credits on the live site.
- Run migration 15 (rate limits) in Supabase.
- Approve the force push that removes the Resend key from history; the other computer must re-clone afterwards.

## Later
- Add units for UoA Creative Arts & Industries and Medical & Health Sciences.
- Speed: load the sign-in library later, add image sizes.
- Save buttons on resource lists.
