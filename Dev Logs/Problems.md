# Open problems · updated 4 December 2026

## Reported by the owner
| # | Problem | State |
| --- | --- | --- |
| 1 | Asked to sign in again in the same browser | Changed locally, not tested with a real account. If it still happens, record the browser, address and how long since the last visit. Safari can clear site storage after 7 days without a visit. |
| 2 | Home totals cut off at 100% zoom on a MacBook | Fixed locally, not pushed. An anchor ad can still cover them. |
| 3 | Desktop heroes with statistics should fit one screen at any normal zoom | Fixed locally for home, university and degree pages. |

## Security
| # | Problem |
| --- | --- |
| 4 | A Resend email key is in the public repository's history. Owner reports (4 Dec) that Resend deleted it; a new key still has to be added to Netlify. |
| 5 | `/api/send-review-copy` let anyone choose the recipient and inject HTML. **Fixed locally on 4 December, not pushed.** The live site still has it. |
| 6 | No rate limiting seen on review, resource or contact submissions. |

## Search visibility (confirmed on the live site)
| # | Problem |
| --- | --- |
| 7 | `/about`, `/explore`, `/search`, `/faq`, `/contact`, `/work-with-us`, `/privacy`, `/terms`, `/guidelines`, `/how-we-score` declare the home page as their canonical address. Several also reuse the home page title. **Fixed locally on 4 December, not pushed.** |
| 8 | `public/robots.txt` overrides `app/robots.ts`, so the sitemap is not listed. **Fixed locally on 4 December, not pushed.** |

## Cleanup
| # | Problem |
| --- | --- |
| 9 | Review-copy email promises a raffle draw. Confirm it exists or remove the line. |
| 10 | Review submission still calls a deleted admin route when a unit is missing. |
| 11 | Leftover files: `page.tsx.CORRUPT`, `units-data.ts.backup`. |
| 12 | The page-view tracker sends data but records nothing (count 0). |
| 13 | A personal email address is written into the public contact route. |

## Found in the 4 December walkthrough
| # | Problem |
| --- | --- |
| 14 | **Broken links, also on the live site.** The Degree link on 40 USYD unit pages leads to a missing page: Medicine and Health (20), Arts and Social Sciences (14), Architecture, Design and Planning (6). `UnitPageClient.tsx` built the address from the faculty name instead of using the degree's slug. **Fixed locally on 4 December, not pushed.** |
| 15 | Resource upload: the file picker offers PDF and Office files only, but the server also accepts JPG and PNG. **Fixed locally on 4 December, not pushed.** |
| 16 | FAQ question buttons do not announce open or closed to screen readers (no `aria-expanded`). **Fixed locally on 4 December, not pushed.** |
| 17 | Review form: "Email copy" shows as complete before it has been touched. **Fixed locally on 4 December, not pushed.** |

## Owner to-dos from earlier notes (may already be done)
- Delete the test reviews and test resource.
- Confirm the contact form test message arrived.
- Verify the domain in Resend and set `RESEND_FROM` (after problem 5).
- Try voting, username change and saving a unit while signed in on the live site.
- Walk through with two Google accounts.
- AdSense: remove ads from `/account/*`.
- Copy the `.env` files privately to this Mac.
- Migration 14: run by the owner (4 Dec); confirm Credits after the push.
- Decide whether to force push the cleaned history.

## Later
- Add units for UoA Creative Arts & Industries and Medical & Health Sciences.
- Speed: load the sign-in library later, add image sizes.
- Save buttons on resource lists.
