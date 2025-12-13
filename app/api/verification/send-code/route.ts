import { NextRequest, NextResponse } from 'next/server';
// import { createClient } from '@supabase/supabase-js';

// TODO: Uncomment when ready to use Supabase
// const supabase = createClient(
//   process.env.NEXT_PUBLIC_SUPABASE_URL!,
//   process.env.SUPABASE_SERVICE_ROLE_KEY!
// );

function generateVerificationCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function POST(request: NextRequest) {
  try {
    const { email, unitId, universitySlug } = await request.json();
    
    // Validate email format
    if (!email || !email.includes('@')) {
      return NextResponse.json(
        { error: 'Invalid email address' },
        { status: 400 }
      );
    }
    
    // Validate university email domain
    const validDomains = [
      '@uni.sydney.edu.au',
      '@sydney.edu.au',
      '@student.sydney.edu.au',
      '@auckland.ac.nz',
      '@unsw.edu.au',
      '@student.unsw.edu.au'
    ];
    
    const isValidDomain = validDomains.some(domain => 
      email.toLowerCase().endsWith(domain)
    );
    
    if (!isValidDomain) {
      return NextResponse.json(
        { error: 'Please use a valid university email address' },
        { status: 400 }
      );
    }
    
    // Generate 6-digit verification code
    const code = generateVerificationCode();
    
    // Set expiry to 15 minutes from now
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + 15);
    
    // TODO: Replace with actual Supabase insertion
    /*
    // Store verification code in database
    const { error: insertError } = await supabase
      .from('verification_codes')
      .insert({
        email: email.toLowerCase(),
        code: code,
        unit_id: unitId, // Optional: can be null
        expires_at: expiresAt.toISOString()
      });
    
    if (insertError) {
      console.error('Error storing verification code:', insertError);
      return NextResponse.json(
        { error: 'Failed to generate verification code' },
        { status: 500 }
      );
    }
    */
    
    // TODO: Send email via your email service provider
    /*
    // Example using a generic email service:
    await sendEmail({
      to: email,
      subject: 'Verify Your Email - RateMyUnits',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2563eb;">Verify Your Email</h2>
          <p>Thank you for submitting a review on RateMyUnits!</p>
          <p>Your verification code is:</p>
          <div style="background-color: #f3f4f6; padding: 20px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 5px; margin: 20px 0;">
            ${code}
          </div>
          <p>This code will expire in 15 minutes.</p>
          <p style="color: #6b7280; font-size: 14px;">
            If you didn't request this code, please ignore this email.
          </p>
          <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;" />
          <p style="color: #9ca3af; font-size: 12px;">
            RateMyUnits - Helping students make informed decisions about their units
          </p>
        </div>
      `
    });
    */
    
    // Temporary response for testing
    console.log('Verification code sent:', {
      email,
      code, // In production, DON'T log the actual code!
      expiresAt: expiresAt.toISOString()
    });
    
    return NextResponse.json({
      success: true,
      message: 'Verification code sent to your email',
      // Remove this in production - only for testing
      _testCode: process.env.NODE_ENV === 'development' ? code : undefined
    });
    
  } catch (error) {
    console.error('Error in email verification:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
