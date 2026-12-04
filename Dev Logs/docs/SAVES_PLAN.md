# My saves: current state and next steps

**3 December update.** Step 3 is built: `/account/saves` previews four of each list with links to `/account/saves/units` and `/account/saves/resources`. Each row has remove with Undo, unit rows show the unit name and university, resource rows show category, helpful votes and "Saved N days ago", and the full pages filter by university. Unit names come from the cached per-university catalogue API, so the page no longer imports the whole catalogue. Guests see an example list. Steps 1 and 2 (one saved-state lookup per page, save icons on unit cards and resource rows) are still to do.

**2 December 2026.** Saved units and saved resources already exist and are live. Migrations 4 and 6 were applied to production on 2 December. This plan covers what's missing and the order to build it.

## What exists today

| Piece | Where | Behaviour |
| --- | --- | --- |
| Storage | `nightdesk_private.saved_units` and `nightdesk_private.saved_resources` | Private tables. Clients can't read them directly. |
| Server functions | `set_unit_saved(campus, code, bool)`, `set_resource_saved(id, bool)`, `my_saved_units()`, `my_saved_resources()` | Signed-in only. Repeated saves are safe. A resource must be approved to be saved. |
| Save button | [SaveButton.tsx](../../components/nightdesk/SaveButton.tsx) | Shown **only** on the unit page and on an individual resource page. Guests are sent to sign in and returned to the same page. |
| List | [/account/saves](../../app/account/saves/page.tsx) | Two lists, Units and Study resources, shown as links. Removing an item means opening it and clicking the button again. |
| Tests | `npm run test:karma` | Covers isolation between accounts, duplicate saves, removal, approval and guest denial. |

## Gaps students will notice

1. **Saving only works from deep pages.** There's no save button on unit cards (university page, degree/major lists, search results) or on the resources list for a unit.
2. **No way to remove from My saves.** Each row needs a remove button.
3. **Saved state is checked one item at a time.** Each SaveButton makes its own RPC call, so a list of 40 unit cards would make 40 requests.
4. **No context in the list.** Unit rows don't show the rating or review count, and resource rows don't show the category or vote count.
5. **No quick access to saves.** My saves is in the sidebar, but a saved unit isn't marked as saved anywhere else.
6. **Deleted or unpublished items vanish silently.** If a resource is unapproved, it disappears from the list with no explanation.

## Build order

### Step 1: Saved state for a whole page in one call (foundation)
- Add a client `SavesContext` next to `AccountContext`. After sign-in it calls `my_saved_units()` and `my_saved_resources()` once and keeps two `Set`s of keys (`campus:CODE` and resource id).
- SaveButton reads from the context instead of making its own RPC, and updates the set optimistically. If the RPC fails, it rolls back and shows a message.
- No database change is needed.

### Step 2: Save toggles everywhere a unit or resource is listed
- Add a compact icon-only `SaveButton` variant (bookmark icon, `aria-pressed`, accessible label "Save COMP2017").
- Place it on [UnitCard](../../components/UnitCard.tsx), on university and degree unit rows, on header search results for units, and on each row of the unit's resources list.
- Guests see the same icon, which links to `/account/create?next=<current page>`. Add the list pages to `isAccountReturnPath` in [account-navigation.ts](../../lib/account-navigation.ts) first.

### Step 3: A better My saves page
- Add a remove button on each row that uses the same RPC. The row fades out and an **Undo** option appears for about 5 seconds.
- Unit rows show the university name, the ten-point rating and the review count, using the existing `/api/reviews/stats/bulk` endpoint.
- Resource rows show the category, the unit and the helpful votes.
- Add a filter by university, which is useful now that profiles can hold extra universities.
- Use friendlier empty states, with a link to My Uni.

### Step 4 (optional): Database additions
- `saved_at` already exists and `my_saved_resources()` sorts by it. Show it as "Saved 3 days ago".
- `saved_count` would expose popularity and is a product decision. If wanted, add a public function that returns counts only, never who saved.

## Acceptance checks
- Two accounts: saves stay separate (already covered by `test:karma`; extend it for undo and remove).
- A guest who clicks save on a unit card returns to that page after Google sign-in, and the item is **not** saved automatically. Saving needs a second click.
- A page with 40 unit cards makes at most 2 saved-state requests.
- Keyboard and screen reader: the toggle announces "Saved" or "Not saved".
- Mobile at 375px: the icon doesn't overlap the card titles.
