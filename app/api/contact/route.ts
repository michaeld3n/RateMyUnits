import { NextRequest, NextResponse } from 'next/server';
import { rateLimit } from '@/lib/rate-limit';

const TOPICS: Record<string, string> = {
  bug: 'Bug report',
  feature: 'Feature suggestion',
  'suggest-unit': 'Add a unit',
  'suggest-uni': 'Add a university',
  report: 'Report a review or resource',
  general: 'General feedback',
  other: 'Other',
};
const LIMITS = { name: 100, email: 200, subject: 150, message: 5000, university: 120, unitCode: 120 } as const;

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const field = (key: keyof typeof LIMITS) =>
    typeof body?.[key] === 'string' ? body[key].trim() : '';
  const name = field('name'), email = field('email'), subject = field('subject'), message = field('message');
  const university = field('university'), unitCode = field('unitCode');
  const topic = TOPICS[body?.feedbackType] ?? 'Other';

  // Validate before anything else so bad requests never reach the mail provider.
  if (!name || !email || !subject || !message)
    return NextResponse.json({ error: 'Please fill in every field.' }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
  for (const [key, max] of Object.entries(LIMITS))
    if (field(key as keyof typeof LIMITS).length > max)
      return NextResponse.json({ error: `Your ${key} is too long (max ${max} characters).` }, { status: 400 });

  const limited = await rateLimit(req, 'contact');
  if (limited) return limited;

  const key = process.env.RESEND_CONTACT_API_KEY || process.env.RESEND_API_KEY;
  if (!key) {
    console.error('Contact form: RESEND_CONTACT_API_KEY / RESEND_API_KEY is not set');
    return NextResponse.json(
      { error: 'Messages can’t be sent right now. Please DM us on Instagram @ratemyunits.' },
      { status: 503 },
    );
  }

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        // Set RESEND_FROM (e.g. RateMyUnits <noreply@ratemyunits.com>) once the domain is verified in Resend.
        from: process.env.RESEND_FROM || 'RateMyUnits <onboarding@resend.dev>',
        to: ['michaeldengyt1@gmail.com'],
        subject: `RateMyUnits ${topic}: ${subject}`.slice(0, 200),
        text: `New contact form message from RateMyUnits\n\nType: ${topic}\nName: ${name}\nEmail: ${email}\nSubject: ${subject}${university ? `\nUniversity: ${university}` : ''}${unitCode ? `\nUnit(s): ${unitCode}` : ''}\n\nMessage:\n${message}\n\n---\nReply to: ${email}`,
        reply_to: email,
      }),
    });
    if (!response.ok) {
      console.error('Contact form: Resend returned', response.status, await response.text().catch(() => ''));
      return NextResponse.json({ error: 'Your message could not be sent. Please try again.' }, { status: 502 });
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Contact form error:', error);
    return NextResponse.json({ error: 'Your message could not be sent. Please try again.' }, { status: 500 });
  }
}
