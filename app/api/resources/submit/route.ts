import { guestNameCheck, ownerDisplayName, submissionOwner } from '@/lib/submission-owner';
import { rateLimit } from '@/lib/rate-limit';
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';

// ── Server-side Supabase client (service role — bypasses RLS for trusted writes) ──
function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  // The browser roles cannot write to resources (migration 16), so only the service key works here.
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
  });
}

/*
 * ─── Supabase SQL to run once ─────────────────────────────────────────────────
 *
 * CREATE TABLE IF NOT EXISTS resources (
 *   id               UUID    DEFAULT gen_random_uuid() PRIMARY KEY,
 *   unit_code        TEXT    NOT NULL,
 *   university_slug  TEXT    NOT NULL,
 *   title            TEXT    NOT NULL,
 *   description      TEXT,
 *   resource_type    TEXT    NOT NULL
 *                      CHECK (resource_type IN ('google_drive', 'file')),
 *   resource_category TEXT   NOT NULL
 *                      CHECK (resource_category IN ('assignments', 'exams', 'quizzes', 'practicals', 'general_notes')),
 *   content          TEXT,          -- URL for google_drive
 *   file_name        TEXT,          -- original filename for file uploads
 *   file_url         TEXT,          -- Cloudflare R2 public URL for uploaded files
 *   submitter_name   TEXT    NOT NULL DEFAULT 'Anonymous Student',
 *   submitter_email  TEXT,          -- optional, for promotions/giveaways
 *   like_count       INTEGER NOT NULL DEFAULT 0,
 *   dislike_count    INTEGER NOT NULL DEFAULT 0,
 *   is_approved      BOOLEAN NOT NULL DEFAULT false,   -- manually reviewed before going live
 *   created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
 * );
 *
 * ALTER TABLE resources ENABLE ROW LEVEL SECURITY;
 *
 * CREATE POLICY "Anyone can read approved resources"
 *   ON resources FOR SELECT USING (is_approved = true);
 *
 * CREATE POLICY "Anyone can insert resources"
 *   ON resources FOR INSERT WITH CHECK (true);
 *
 * DROP POLICY IF EXISTS "Anyone can update vote counts" ON resources;
 * CREATE POLICY "Anyone can update vote counts"
 *   ON resources FOR UPDATE USING (true) WITH CHECK (true);
 *
 * -- To update default on existing table:
 * -- ALTER TABLE resources ALTER COLUMN is_approved SET DEFAULT false;
 *
 * ─────────────────────────────────────────────────────────────────────────────
 */

// ── R2 client (server-side only) ─────────────────────────────────────────────
const r2 = new S3Client({
  region: 'auto',
  endpoint: `https://${process.env.CLOUDFLARE_R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.CLOUDFLARE_R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY!,
  },
});

const R2_BUCKET = process.env.CLOUDFLARE_R2_BUCKET_NAME!;
const R2_PUBLIC_URL = (process.env.CLOUDFLARE_R2_PUBLIC_URL || '').replace(/\/$/, '');

const ALLOWED_MIME_TYPES: Record<string, string> = {
  'application/pdf': 'pdf',
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'pptx',
  'application/vnd.ms-powerpoint': 'ppt',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
  'application/msword': 'doc',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx',
  'application/vnd.ms-excel': 'xls',
};
const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20 MB

// ── Shared validation ─────────────────────────────────────────────────────────
function validateCommonFields(fields: Record<string, string | null | undefined>) {
  if (!fields.unitCode || !fields.universitySlug) {
    return 'Missing required fields: unitCode and universitySlug';
  }
  if (!fields.title || fields.title.trim().length < 3) {
    return 'Title must be at least 3 characters';
  }
  if (!['google_drive', 'file'].includes(fields.resourceType ?? '')) {
    return 'Invalid resource type';
  }
  if (!['assignments', 'exams', 'quizzes', 'practicals', 'general_notes'].includes(fields.resourceCategory ?? '')) {
    return 'Invalid resource category';
  }
  if (!fields.submitterName || fields.submitterName.trim().length === 0) {
    return 'Submitter name is required';
  }
  if (!/^[a-z0-9-]{2,60}$/.test(fields.universitySlug ?? '') || !/^[A-Za-z0-9]{2,20}$/.test(fields.unitCode ?? '')) {
    return 'Invalid unit or university';
  }
  const limits: [string, number, string][] = [
    ['title', 200, 'Title'], ['description', 2000, 'Description'], ['submitterName', 40, 'Name'],
    ['submitterEmail', 200, 'Email'], ['content', 2000, 'Link'], ['fileName', 200, 'File name'],
  ];
  for (const [key, max, label] of limits) {
    const value = fields[key];
    if (value !== null && value !== undefined && (typeof value !== 'string' || value.length > max)) {
      return `${label} is too long (max ${max} characters)`;
    }
  }
  return null;
}

// Only real Google Drive or Docs addresses, not any URL that merely mentions one.
function isGoogleDriveLink(value: string | null | undefined) {
  if (!value) return false;
  try {
    const url = new URL(value.trim());
    return url.protocol === 'https:' && (url.hostname === 'drive.google.com' || url.hostname === 'docs.google.com');
  } catch {
    return false;
  }
}

// ── POST handler ──────────────────────────────────────────────────────────────
export async function POST(request: NextRequest) {
  try {
    const supabase = getSupabaseAdmin();
    if (!supabase) {
      return NextResponse.json({ error: 'Database not configured' }, { status: 500 });
    }

    const owner = await submissionOwner(request,supabase);
    if (owner instanceof NextResponse) return owner;
    const limited = await rateLimit(request, 'resource', owner);
    if (limited) return limited;
    const contentType = request.headers.get('content-type') || '';
    let file:File | null = null;
    let fields: Record<string, string | null | undefined>;
    let objectKey: string | undefined;
    let uploadedFileUrl: string | null = null;
    let uploadedFileName: string | null = null;

    // ── Parse body ────────────────────────────────────────────────────────────
    if (contentType.includes('multipart/form-data')) {
      // File upload path
      const formData = await request.formData();
      fields = {
        unitCode:          formData.get('unitCode') as string,
        universitySlug:    formData.get('universitySlug') as string,
        title:             formData.get('title') as string,
        description:       formData.get('description') as string | null,
        resourceType:      formData.get('resourceType') as string,
        resourceCategory:  formData.get('resourceCategory') as string,
        submitterName:     formData.get('submitterName') as string,
        submitterEmail:    formData.get('submitterEmail') as string | null,
        content:           null,
      };

      file = formData.get('file') as File | null;
    } else {
      // JSON path (Google Drive links)
      try {
        fields = await request.json();
      } catch {
        return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
      }
    }

    // ── Validate common fields ────────────────────────────────────────────────
    const validationError = validateCommonFields(fields);
    if (validationError) {
      return NextResponse.json({ error: validationError }, { status: 400 });
    }

    // Only units in the catalogue, matched within their own university.
    const unit = await supabase
      .from('units')
      .select('id, universities!inner(slug)')
      .eq('code', fields.unitCode!.toUpperCase().trim())
      .eq('universities.slug', fields.universitySlug!.toLowerCase().trim())
      .maybeSingle();
    if (unit.error) return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });
    if (!unit.data) {
      return NextResponse.json(
        { error: `${fields.unitCode} isn’t open for resources yet. Use the contact page to ask for it to be added.` },
        { status: 404 }
      );
    }

    // Signed-in students post as their username (or Anonymous Student); guests may not borrow one.
    if (owner) {
      const name = await ownerDisplayName(supabase, owner, fields.submitterName!.trim() === 'Anonymous Student');
      if (!name) return NextResponse.json({ error: 'Account service unavailable.' }, { status: 503 });
      fields.submitterName = name;
    } else {
      const nameProblem = await guestNameCheck(supabase, fields.submitterName);
      if (nameProblem) return nameProblem;
    }

    if (fields.resourceType === 'file') {
      if (!file || file.size === 0) {
        return NextResponse.json({ error: 'No file provided' }, { status: 400 });
      }
      if (file.size > MAX_FILE_SIZE) {
        return NextResponse.json({ error: 'File too large (max 20 MB)' }, { status: 400 });
      }
      const mimeType = file.type;
      if (!ALLOWED_MIME_TYPES[mimeType]) {
        return NextResponse.json(
          { error: 'Only PDF, DOCX, PPTX, XLSX, JPG, and PNG files are allowed' },
          { status: 400 }
        );
      }

      // Give each uploaded file a unique key before recording its metadata.
      const tempId = crypto.randomUUID();
      const safeFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      objectKey = `resources/${fields.universitySlug}/${fields.unitCode?.toUpperCase()}/${tempId}-${safeFileName}`;

      const arrayBuffer = await file.arrayBuffer();
      await r2.send(new PutObjectCommand({
        Bucket: R2_BUCKET,
        Key: objectKey,
        Body: new Uint8Array(arrayBuffer),
        ContentType: mimeType,
        ContentDisposition: `inline; filename="${safeFileName}"`,
      }));

      uploadedFileUrl = R2_PUBLIC_URL ? `${R2_PUBLIC_URL}/${objectKey}` : null;
      uploadedFileName = file.name;
    } else if (fields.resourceType === 'google_drive') {
      if (!isGoogleDriveLink(fields.content)) {
        return NextResponse.json(
          { error: 'A valid Google Drive link is required' },
          { status: 400 }
        );
      }
    }

    // ── Insert into Supabase ──────────────────────────────────────────────────
    const payload = {
        unit_code:        fields.unitCode!.toUpperCase().trim(),
        university_slug:  fields.universitySlug!.toLowerCase().trim(),
        title:            fields.title!.trim(),
        description:      fields.description?.trim() || null,
        resource_type:    fields.resourceType,
        resource_category: fields.resourceCategory,
        content:          fields.content?.trim() || null,
        file_name:        uploadedFileName || fields.fileName || null,
        file_url:         uploadedFileUrl,
        submitter_name:   fields.submitterName!.trim(),
        submitter_email:  fields.submitterEmail?.trim() || null,
        like_count:       0,
        dislike_count:    0,
        is_approved:      false,   // requires manual approval before going live
    };
    const {data:inserted,error} = owner
      ? await supabase.rpc('insert_student_resource',{owner_id:owner,payload})
      : await supabase.from('resources').insert(payload).select('id').single();

    if (error) {
      // A confirmed SQL rejection means no metadata row references this object.
      if (objectKey && /^[A-Z0-9]{5}$/.test(error.code ?? '')) {
        try {await r2.send(new DeleteObjectCommand({Bucket:R2_BUCKET,Key:objectKey}));}
        catch {console.error('Could not clean up rejected resource upload', objectKey);}
      }
      console.error('Supabase insert error:', error);
      return NextResponse.json(
        { error: 'Failed to save resource', details: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, id: owner ? inserted : inserted?.id }, { status: 201 });
  } catch (err) {
    console.error('Resources submit API error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
