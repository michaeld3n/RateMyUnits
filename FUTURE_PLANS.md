# RateMyUnits — Future Plans

## Core Review System Improvements

### Structured Multi-Dimension Ratings
Replace the single score with per-dimension ratings:
- Workload (1–5)
- Lecture quality (1–5)
- Assessment difficulty (1–5)
- Career usefulness (1–5)
- Estimated weekly hours (dropdown: <5 / 5–10 / 10–15 / 15+)
- **Grade achieved** (optional: HD / D / CR / P / F) — shown as grade distribution histogram on unit page

### Upvoted Unit Tags
Quick-click tags students can apply to a unit:
`heavy group work` `bell curved` `attendance mandatory` `online friendly`
`destroys WAM` `boosts WAM` `essay heavy` `exam only` `recordings available`
Tags shown sorted by upvote count on each unit page.

### "Survival Tips" Section
Pinned, upvotable one-liner tips per unit.
e.g. _"Start assignment 2 early — it takes 3× longer than expected"_
Separate from full reviews. Quick to submit, instantly useful.

---

## Resources Section (Per Unit)

### Phase 1 — Links Only (free, zero storage cost)
Users submit links to helpful resources:
- Title, URL, type (Video / Notes / Past Exam / Website / Other)
- Upvoting
- Users host their own files on Google Drive, YouTube, Notion, etc.

**Database table:**
```sql
CREATE TABLE resources (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  unit_id UUID REFERENCES units(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  type TEXT, -- 'video', 'notes', 'past-exam', 'website', 'other'
  upvotes INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### Phase 2 — File Uploads (when revenue supports it)
- Use **Cloudflare R2** for storage (zero egress fees, $0.015/GB)
- Supabase stores metadata only (file URL, upvotes, unit_id)
- Show as download button, not embedded viewer (more cost-efficient)

---

## Differentiation Features

### Unit Comparison Tool
Side-by-side compare two units — useful when choosing electives.
No Australian student review site does this well.

### WAM Impact Indicator
Community-voted: does this unit tend to help or hurt your WAM?
Aggregated thumbs up/down shown on each unit card.

### Verified Reviews
Require university email (`.edu.au`) to post reviews.
Instantly more trustworthy than StudentVIP's fully anonymous system.

### Lecturer Ratings
Rate teaching quality separately from the unit itself.
No good Australian equivalent of RateMyProfessors exists.

### "Currently Studying This" Counter
Students mark units they're enrolled in this semester.
Creates a live, active feel on unit pages.

### Study Group Finder
Per unit, students signal they want study partners.
No accounts needed — just a simple form.

---

## Technical Notes

- **Storage**: Cloudflare R2 preferred over Supabase Storage for file hosting (zero egress vs $0.09/GB)
- **Review trust**: Consider uni email verification before scaling
- **Grade data**: Store as enum `HD | D | CR | P | F | N` in reviews table
