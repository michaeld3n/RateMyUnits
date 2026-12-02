import { NextRequest, NextResponse } from 'next/server';

interface ContactFormData {
  name: string;
  email: string;
  subject: string;
  message: string;
  feedbackType: string;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as ContactFormData;
    const { name, email, subject, message, feedbackType } = body;

    const feedbackTypeLabels: Record<string, string> = {
      bug: '🐛 Bug Report',
      feature: '💡 Feature Suggestion',
      'suggest-unit': '📚 Suggest a Unit',
      general: '⭐ General Feedback',
      other: '📧 Other'
    };

    const emailContent = `
New Contact Form Submission from RateMyUnits

Type: ${feedbackTypeLabels[feedbackType] || 'Unknown'}
Name: ${name}
Email: ${email}
Subject: ${subject}

Message:
${message}

---
Reply to: ${email}
    `;

    const key = process.env.RESEND_CONTACT_API_KEY || process.env.RESEND_API_KEY;
    if (!key) return NextResponse.json({error:'Contact delivery is unavailable.'},{status:503});
    // Send email using Resend
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${key}`,
      },
      body: JSON.stringify({
        from: 'RateMyUnits <onboarding@resend.dev>',
        to: ['michaeldengyt1@gmail.com'],
        subject: `RateMyUnits ${feedbackTypeLabels[feedbackType] || 'Contact'}: ${subject}`,
        text: emailContent,
        reply_to: email,
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to send email');
    }

    return NextResponse.json({ 
      success: true, 
      message: 'Message sent successfully' 
    }, { status: 200 });

  } catch (error) {
    console.error('Contact form error:', error);
    return NextResponse.json({ 
      success: false, 
      message: 'Failed to send message' 
    }, { status: 500 });
  }
}