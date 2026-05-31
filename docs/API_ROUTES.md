# RateMyUnits — API Routes

All API routes live under `app/api/` using Next.js App Router route handlers.

---

## `POST /api/reviews/submit`

Submits a new unit review.

**Request body:**
```json
{
  "unit_code": "ACCT1006",
  "overall_rating": 4.2,
  "instructional_clarity": 4,
  "difficulty": 3,
  "workload": 3,
  "assessment_fairness": 5,
  "content_clarity": 4,
  "support_access": 4,
  "enjoyment": 5,
  "stress": 3,
  "value_for_effort": 4,
  "career_relevance": 5,
  "learning_value": 4,
  "satisfaction": 5,
  "review_text": "Great unit overall.",
  "study_tips": "Start assessments early.",
  "semester": "S1",
  "year": "2025",
  "display_name": "Anonymous"
}
```

**Response:** `{ success: true }` or error

---

## `GET /api/reviews/[unitCode]`

Fetches all reviews for a unit.

**Params:** `unitCode` — the unit's code string  
**Response:** Array of review objects

---

## `GET /api/search`

Global search across units and universities.

**Query params:**
- `q` — search query string
- `university` — optional filter

**Response:** Array of `{ type: 'unit' | 'university', ... }` matches

---

## `POST /api/analytics`

Records an internal analytics event in Supabase (page views, actions).

**Request body:**
```json
{
  "event": "page_view",
  "path": "/university/usyd/unit/acct1006",
  "metadata": {}
}
```

---

## `POST /api/contact`

Sends a contact form email via Resend.

**Request body:**
```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "message": "Hello..."
}
```

---

## Admin Routes (`/api/admin/`)

Protected routes used by the `/admin` dashboard:
- `GET /api/admin/reviews` — fetch all reviews
- `DELETE /api/admin/reviews/[id]` — delete a review
- `GET /api/admin/stats` — platform-wide statistics

Authentication is checked server-side via a secret header or cookie.
