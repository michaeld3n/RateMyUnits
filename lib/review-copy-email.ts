// The "email me a copy" message. Only /api/reviews/submit sends it, after the review is
// saved, so nobody can use our mail account to send their own message to an address.
import { Resend } from 'resend';
import { allUnits, allUniversities } from './units-data';

interface EmailReviewData {
  email: string;
  reviewCode: string;
  unitCode: string;
  unitName: string;
  universityName: string;
  overallRating: number;
  reviewText: string;
  studyTips: string;
  semester: string;
  year: number;
  displayName: string;
  timestamp: string;
  ratings: {
    instructional_clarity: number;
    difficulty: number;
    workload: number;
    assessment_fairness: number;
    content_clarity: number;
    support_access: number;
    enjoyment: number;
    stress: number;
    value_for_effort: number;
    career_relevance: number;
    learning_value: number;
    satisfaction: number;
  };
}

// Typed text is shown as text only: no markup, no links, limited length.
export function safeText(value: unknown, max: number): string {
  return String(value ?? '')
    .slice(0, max)
    .replace(/(?:https?:\/\/|www\.)\S+|\b[\w-]+(?:\.[\w-]+)*\.[a-z]{2,}\b(?:\/\S*)?/gi, '[link removed]')
    .replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

export function reviewCopyHtml(data: EmailReviewData): string {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Your Review Copy - RateMyUnits</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f3f4f6;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
          
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #2563eb 0%, #9333ea 100%); padding: 40px 30px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 32px; font-weight: bold;">RateMyUnits</h1>
              <p style="margin: 10px 0 0 0; color: #e0e7ff; font-size: 16px;">Thank you for your review!</p>
            </td>
          </tr>

          <!-- Review Code Box -->
          <tr>
            <td style="padding: 30px; background-color: #fef3c7; border-bottom: 3px solid #f59e0b;">
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center">
                    <p style="margin: 0 0 10px 0; font-size: 14px; color: #92400e; font-weight: 600; text-transform: uppercase; letter-spacing: 1px;">Your Review Code</p>
                    <h2 style="margin: 0; font-size: 48px; color: #b45309; font-weight: bold; letter-spacing: 4px; font-family: 'Courier New', monospace;">${data.reviewCode}</h2>
                    <p style="margin: 15px 0 0 0; font-size: 13px; color: #92400e;">🎉 Save this 10-digit code for our raffle draw!</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Review Details -->
          <tr>
            <td style="padding: 30px;">
              <h2 style="margin: 0 0 20px 0; color: #1f2937; font-size: 24px; font-weight: bold;">Your Review Details</h2>
              
              <!-- Unit Info -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 25px; background-color: #f9fafb; border-radius: 8px; padding: 20px;">
                <tr>
                  <td>
                    <p style="margin: 0 0 5px 0; font-size: 14px; color: #6b7280; font-weight: 600;">Unit</p>
                    <p style="margin: 0 0 10px 0; font-size: 18px; color: #1f2937; font-weight: bold;">${data.unitCode} - ${data.unitName}</p>
                    <p style="margin: 0 0 5px 0; font-size: 14px; color: #6b7280;">University: <span style="color: #1f2937; font-weight: 600;">${data.universityName}</span></p>
                    <p style="margin: 0 0 5px 0; font-size: 14px; color: #6b7280;">Semester: <span style="color: #1f2937; font-weight: 600;">${data.semester} ${data.year}</span></p>
                    <p style="margin: 0; font-size: 14px; color: #6b7280;">Submitted by: <span style="color: #1f2937; font-weight: 600;">${data.displayName}</span></p>
                  </td>
                </tr>
              </table>

              <!-- Overall Rating -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 25px;">
                <tr>
                  <td>
                    <p style="margin: 0 0 10px 0; font-size: 14px; color: #6b7280; font-weight: 600;">Overall Rating</p>
                    <p style="margin: 0; font-size: 32px; color: #f59e0b; font-weight: bold;">
                      ${'⭐'.repeat(Math.round(data.overallRating))}${'☆'.repeat(5 - Math.round(data.overallRating))} ${(data.overallRating * 2).toFixed(1)}/10
                    </p>
                  </td>
                </tr>
              </table>

              <!-- Review Text -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 25px; background-color: #eff6ff; border-left: 4px solid #3b82f6; border-radius: 8px; padding: 20px;">
                <tr>
                  <td>
                    <p style="margin: 0 0 10px 0; font-size: 14px; color: #1e40af; font-weight: 600;">Your Review</p>
                    <p style="margin: 0; font-size: 14px; color: #1f2937; line-height: 1.6;">${data.reviewText || 'No review text provided.'}</p>
                  </td>
                </tr>
              </table>

              ${data.studyTips ? `
              <!-- Study Tips -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 25px; background-color: #ecfdf5; border-left: 4px solid #10b981; border-radius: 8px; padding: 20px;">
                <tr>
                  <td>
                    <p style="margin: 0 0 10px 0; font-size: 14px; color: #065f46; font-weight: 600;">Study Tips</p>
                    <p style="margin: 0; font-size: 14px; color: #1f2937; line-height: 1.6;">${data.studyTips}</p>
                  </td>
                </tr>
              </table>
              ` : ''}

              <!-- Component Ratings -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 25px;">
                <tr>
                  <td>
                    <p style="margin: 0 0 15px 0; font-size: 16px; color: #1f2937; font-weight: bold;">Component Ratings</p>
                    
                    <!-- Academics Section -->
                    <p style="margin: 0 0 10px 0; font-size: 13px; color: #6b7280; font-weight: 600; text-transform: uppercase;">Academics</p>
                    <table width="100%" cellpadding="8" cellspacing="0" style="margin-bottom: 15px;">
                      <tr>
                        <td style="font-size: 13px; color: #4b5563; border-bottom: 1px solid #e5e7eb;">📚 Instruction</td>
                        <td align="right" style="font-size: 13px; color: #1f2937; font-weight: 600; border-bottom: 1px solid #e5e7eb;">${(data.ratings.instructional_clarity * 2).toFixed(1)}/10</td>
                      </tr>
                      <tr>
                        <td style="font-size: 13px; color: #4b5563; border-bottom: 1px solid #e5e7eb;">🎯 Difficulty</td>
                        <td align="right" style="font-size: 13px; color: #1f2937; font-weight: 600; border-bottom: 1px solid #e5e7eb;">${(data.ratings.difficulty * 2).toFixed(1)}/10</td>
                      </tr>
                      <tr>
                        <td style="font-size: 13px; color: #4b5563; border-bottom: 1px solid #e5e7eb;">⏱️ Workload</td>
                        <td align="right" style="font-size: 13px; color: #1f2937; font-weight: 600; border-bottom: 1px solid #e5e7eb;">${(data.ratings.workload * 2).toFixed(1)}/10</td>
                      </tr>
                      <tr>
                        <td style="font-size: 13px; color: #4b5563; border-bottom: 1px solid #e5e7eb;">✅ Assessment</td>
                        <td align="right" style="font-size: 13px; color: #1f2937; font-weight: 600; border-bottom: 1px solid #e5e7eb;">${(data.ratings.assessment_fairness * 2).toFixed(1)}/10</td>
                      </tr>
                      <tr>
                        <td style="font-size: 13px; color: #4b5563; border-bottom: 1px solid #e5e7eb;">📖 Content</td>
                        <td align="right" style="font-size: 13px; color: #1f2937; font-weight: 600; border-bottom: 1px solid #e5e7eb;">${(data.ratings.content_clarity * 2).toFixed(1)}/10</td>
                      </tr>
                      <tr>
                        <td style="font-size: 13px; color: #4b5563; border-bottom: 1px solid #e5e7eb;">🆘 Support</td>
                        <td align="right" style="font-size: 13px; color: #1f2937; font-weight: 600; border-bottom: 1px solid #e5e7eb;">${(data.ratings.support_access * 2).toFixed(1)}/10</td>
                      </tr>
                    </table>

                    <!-- Student Experience Section -->
                    <p style="margin: 0 0 10px 0; font-size: 13px; color: #6b7280; font-weight: 600; text-transform: uppercase;">Student Experience</p>
                    <table width="100%" cellpadding="8" cellspacing="0">
                      <tr>
                        <td style="font-size: 13px; color: #4b5563; border-bottom: 1px solid #e5e7eb;">😊 Enjoyment</td>
                        <td align="right" style="font-size: 13px; color: #1f2937; font-weight: 600; border-bottom: 1px solid #e5e7eb;">${(data.ratings.enjoyment * 2).toFixed(1)}/10</td>
                      </tr>
                      <tr>
                        <td style="font-size: 13px; color: #4b5563; border-bottom: 1px solid #e5e7eb;">😰 Stress</td>
                        <td align="right" style="font-size: 13px; color: #1f2937; font-weight: 600; border-bottom: 1px solid #e5e7eb;">${(data.ratings.stress * 2).toFixed(1)}/10</td>
                      </tr>
                      <tr>
                        <td style="font-size: 13px; color: #4b5563; border-bottom: 1px solid #e5e7eb;">💪 Value</td>
                        <td align="right" style="font-size: 13px; color: #1f2937; font-weight: 600; border-bottom: 1px solid #e5e7eb;">${(data.ratings.value_for_effort * 2).toFixed(1)}/10</td>
                      </tr>
                      <tr>
                        <td style="font-size: 13px; color: #4b5563; border-bottom: 1px solid #e5e7eb;">💼 Career</td>
                        <td align="right" style="font-size: 13px; color: #1f2937; font-weight: 600; border-bottom: 1px solid #e5e7eb;">${(data.ratings.career_relevance * 2).toFixed(1)}/10</td>
                      </tr>
                      <tr>
                        <td style="font-size: 13px; color: #4b5563; border-bottom: 1px solid #e5e7eb;">🎓 Learning</td>
                        <td align="right" style="font-size: 13px; color: #1f2937; font-weight: 600; border-bottom: 1px solid #e5e7eb;">${(data.ratings.learning_value * 2).toFixed(1)}/10</td>
                      </tr>
                      <tr>
                        <td style="font-size: 13px; color: #4b5563; border-bottom: 1px solid #e5e7eb;">⭐ Satisfaction</td>
                        <td align="right" style="font-size: 13px; color: #1f2937; font-weight: 600; border-bottom: 1px solid #e5e7eb;">${(data.ratings.satisfaction * 2).toFixed(1)}/10</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <!-- Timestamp -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 20px;">
                <tr>
                  <td style="font-size: 12px; color: #9ca3af; text-align: center;">
                    Submitted on ${data.timestamp}
                  </td>
                </tr>
              </table>

            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #f9fafb; padding: 30px; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="margin: 0 0 10px 0; font-size: 14px; color: #1f2937; font-weight: 600;">What happens next?</p>
              <p style="margin: 0 0 20px 0; font-size: 13px; color: #6b7280; line-height: 1.6;">
                Your review is now pending moderation. Once approved, it will be visible to all students on RateMyUnits. You'll be automatically entered into our raffle draw!
              </p>
              <table cellpadding="0" cellspacing="0" style="margin: 0 auto;">
                <tr>
                  <td style="background: linear-gradient(135deg, #2563eb 0%, #9333ea 100%); border-radius: 8px; padding: 12px 24px;">
                    <a href="https://ratemyunits.com" style="color: #ffffff; text-decoration: none; font-size: 14px; font-weight: 600;">Visit RateMyUnits</a>
                  </td>
                </tr>
              </table>
              <p style="margin: 20px 0 0 0; font-size: 12px; color: #9ca3af;">
                © ${new Date().getFullYear()} RateMyUnits. All rights reserved.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
    `;
}

export interface ReviewCopyRequest {
  email: unknown;
  reviewCode: unknown;
  universitySlug: string;
  unitCode: string;
  overallRating: number;
  ratings: EmailReviewData['ratings'];
  reviewText: unknown;
  studyTips: unknown;
  semester: unknown;
  year: unknown;
  displayName: string;
}

/** Sends the copy if it was asked for. Never throws: the review is already saved. */
export async function sendReviewCopy(request: ReviewCopyRequest): Promise<boolean> {
  try {
    const key = process.env.RESEND_API_KEY || process.env.RESEND_CONTACT_API_KEY;
    const email = typeof request.email === 'string' ? request.email.trim() : '';
    if (!key || email.length > 200 || !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email)) return false;
    // Unit and university names come from our own catalogue, never from the request.
    const unit = allUnits.find((u) => u.universitySlug === request.universitySlug && u.code === request.unitCode);
    const university = allUniversities.find((u) => u.slug === request.universitySlug);
    if (!unit || !university) return false;
    const code = /^[A-Z0-9-]{6,20}$/i.test(String(request.reviewCode)) ? String(request.reviewCode) : 'none';
    const unitCode = unit.displayCode || unit.code;
    const { error } = await new Resend(key).emails.send({
      from: process.env.RESEND_FROM || 'RateMyUnits <onboarding@resend.dev>',
      to: [email],
      subject: `Your Review Copy - ${unitCode} | Review Code: ${code}`,
      html: reviewCopyHtml({
        email,
        reviewCode: code,
        unitCode,
        unitName: unit.name.replace(/&/g, '&amp;').replace(/</g, '&lt;'),
        universityName: university.name,
        overallRating: request.overallRating,
        ratings: request.ratings,
        reviewText: safeText(request.reviewText, 5000),
        studyTips: safeText(request.studyTips, 2000),
        semester: safeText(request.semester, 30),
        year: Number(request.year) || 0,
        displayName: safeText(request.displayName, 60),
        timestamp: new Date().toLocaleString('en-AU', { timeZone: 'Australia/Sydney', dateStyle: 'full', timeStyle: 'short' }),
      }),
    });
    if (error) console.error('Review copy: Resend returned', error.name, error.message);
    return !error;
  } catch (error) {
    console.error('Review copy failed:', error);
    return false;
  }
}
