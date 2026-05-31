# Resources Feature — Architecture

## Overview

Users can upload study resources (PDFs, notes, links) tied to a specific unit. Resources behave like comments — they have likes, replies, and a dedicated page per unit.

---

## URL Structure

```
/university/[university]/unit/[unit]/resources
```

Separate page from the unit overview. Next.js code-splits it automatically — no performance cost on the main unit page unless the user navigates there.

---

## Storage Options

Three ways a resource can be stored/served:

| Type | Where file lives | Cost |
|------|-----------------|------|
| `r2` | Cloudflare R2 | ~$0.015/GB/month |
| `gdrive` | Google Drive (user's own) | Free |
| `link` | External URL (no file) | Free |

### Cloudflare R2 (primary for uploads)
- User selects file → browser requests a **presigned upload URL** from your API
- Browser uploads **directly to R2** — file never passes through your server
- Zero RAM impact on Next.js server
- R2 serves files from Cloudflare's edge CDN globally

### Google Drive (free embed option)
- User pastes a Google Drive share link
- Frontend converts it to an embed URL:
  ```
  https://drive.google.com/file/d/{FILE_ID}/view
  →
  https://drive.google.com/file/d/{FILE_ID}/preview
  ```
- Embedded in a small `<iframe>` — no storage cost to you at all
- Limitation: user must set their Drive file to "Anyone with the link can view"

### External Link
- Just a URL, no embedding — rendered as a styled anchor tag

---

## Supabase Schema

```sql
-- Resources table
CREATE TABLE resources (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  unit_code     TEXT NOT NULL,        -- e.g. 'CHEM1001-UWA'
  university    TEXT NOT NULL,        -- e.g. 'uwa'
  uploader_id   TEXT,                 -- anonymous fingerprint or future user id
  title         TEXT NOT NULL,
  description   TEXT,
  type          TEXT NOT NULL,        -- 'r2' | 'gdrive' | 'link'
  r2_key        TEXT,                 -- set when type = 'r2'
  embed_url     TEXT,                 -- set when type = 'gdrive' or 'link'
  likes_count   INT DEFAULT 0,
  created_at    TIMESTAMPTZ DEFAULT now()
);

-- Likes (one per fingerprint per resource)
CREATE TABLE resource_likes (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  resource_id   UUID REFERENCES resources(id) ON DELETE CASCADE,
  fingerprint   TEXT NOT NULL,
  created_at    TIMESTAMPTZ DEFAULT now(),
  UNIQUE(resource_id, fingerprint)
);

-- Replies (1 level of threading)
CREATE TABLE resource_replies (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  resource_id   UUID REFERENCES resources(id) ON DELETE CASCADE,
  parent_id     UUID REFERENCES resource_replies(id) ON DELETE CASCADE,
  uploader_id   TEXT,
  content       TEXT NOT NULL,
  created_at    TIMESTAMPTZ DEFAULT now()
);

-- Indexes
CREATE INDEX ON resources(unit_code, university);
CREATE INDEX ON resource_replies(resource_id);
```

`likes_count` is a **denormalized counter** updated via a Supabase RPC function — avoids a slow `COUNT(*)` join on every page load.

---

## API Routes

```
POST /api/resources/presign     → returns R2 presigned upload URL
POST /api/resources/register    → saves metadata to Supabase after upload
GET  /api/resources?unit=&uni=  → fetch paginated resources for a unit
POST /api/resources/[id]/like   → toggle like
POST /api/resources/[id]/reply  → post a reply
```

---

## Upload Flow

```
1. User fills form (title, description, selects file or pastes Drive link)

For R2 upload:
  2a. POST /api/resources/presign  →  { uploadUrl, r2Key }
  3a. Browser PUT file directly to uploadUrl  (no server RAM)
  4a. POST /api/resources/register { type:'r2', r2Key, title, ... }

For Google Drive:
  2b. User pastes Drive share URL
  3b. Frontend extracts FILE_ID, builds preview URL
  4b. POST /api/resources/register { type:'gdrive', embed_url, title, ... }

For external link:
  2c. POST /api/resources/register { type:'link', embed_url, title, ... }
```

---

## Frontend — Embed Rendering

```tsx
// PDF from R2 — lazy, user-triggered
const [previewOpen, setPreviewOpen] = useState(false);

{resource.type === 'r2' && (
  previewOpen
    ? <iframe
        src={`https://pub.r2.yourdomain.com/${resource.r2_key}`}
        className="w-full h-64 rounded-lg border"
        loading="lazy"
      />
    : <button onClick={() => setPreviewOpen(true)}>Preview PDF</button>
)}

// Google Drive — small embed, always shown
{resource.type === 'gdrive' && (
  <iframe
    src={resource.embed_url}   // .../preview URL
    className="w-full h-48 rounded-lg border"
    allow="autoplay"
  />
)}

// Link
{resource.type === 'link' && (
  <a href={resource.embed_url} target="_blank" rel="noopener noreferrer">
    {resource.title}
  </a>
)}
```

**Key rule:** R2 PDFs are **not auto-embedded** — user clicks "Preview" to load them. Google Drive embeds are small (`h-48`) and always shown since they're lightweight iframes served by Google.

---

## Performance

| Concern | Solution |
|---------|----------|
| File upload RAM | Direct browser → R2 presigned upload, server never sees bytes |
| Page load speed | Resources page is separate route — zero cost on unit main page |
| PDF auto-loading | Gated behind "Preview" button |
| Likes performance | Denormalized `likes_count` counter, no JOIN |
| Pagination | Fetch 10 resources at a time with Supabase range queries |
| R2 bandwidth | Cloudflare CDN serves files from edge — fast globally |

---

## Implementation Order

1. **Supabase** — run schema SQL, add RLS policies
2. **API routes** — presign, register, fetch, like, reply
3. **`/resources` page** — resource list, upload form
4. **Embed components** — R2 preview toggle, Drive iframe, link card
5. **Likes + replies UI**
6. **Link from unit page** — add "Resources (n)" tab/button pointing to `/resources`

---

## Google Drive Embed — URL Conversion

```ts
// Extract FILE_ID from share URL
// https://drive.google.com/file/d/FILE_ID/view?usp=sharing
function driveShareToEmbed(shareUrl: string): string | null {
  const match = shareUrl.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (!match) return null;
  return `https://drive.google.com/file/d/${match[1]}/preview`;
}
```

User requirement: file must be shared as "Anyone with the link can view" — show this as a helper note in the upload form.
