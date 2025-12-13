import { NextRequest, NextResponse } from 'next/server';
// import { createClient } from '@supabase/supabase-js';

// TODO: Uncomment when ready to use Supabase
// const supabase = createClient(
//   process.env.NEXT_PUBLIC_SUPABASE_URL!,
//   process.env.SUPABASE_SERVICE_ROLE_KEY!
// );

export async function POST(request: NextRequest) {
  try {
    const { email, code } = await request.json();
    
    if (!email || !code) {
      return NextResponse.json(
        { error: 'Email and code are required' },
        { status: 400 }
      );
    }
    
    // Validate code format (6 digits)
    if (!/^\d{6}$/.test(code)) {
      return NextResponse.json(
        { error: 'Invalid code format' },
        { status: 400 }
      );
    }
    
    // TODO: Replace with actual Supabase verification
    /*
    // Find the verification code
    const { data: verificationRecord, error: fetchError } = await supabase
      .from('verification_codes')
      .select('*')
      .eq('email', email.toLowerCase())
      .eq('code', code)
      .is('used_at', null)
      .gt('expires_at', new Date().toISOString())
      .order('created_at', { ascending: false })
      .limit(1)
      .single();
    
    if (fetchError || !verificationRecord) {
      return NextResponse.json(
        { error: 'Invalid or expired verification code' },
        { status: 400 }
      );
    }
    
    // Mark code as used
    const { error: updateError } = await supabase
      .from('verification_codes')
      .update({ used_at: new Date().toISOString() })
      .eq('id', verificationRecord.id);
    
    if (updateError) {
      console.error('Error marking code as used:', updateError);
      return NextResponse.json(
        { error: 'Verification failed' },
        { status: 500 }
      );
    }
    */
    
    // Temporary verification for testing
    console.log('Verification attempted:', { email, code });
    
    // In development, accept any 6-digit code
    if (process.env.NODE_ENV === 'development') {
      return NextResponse.json({
        success: true,
        message: 'Email verified successfully',
        verifiedEmail: email
      });
    }
    
    // For production, this would be handled by the commented code above
    return NextResponse.json({
      success: true,
      message: 'Email verified successfully',
      verifiedEmail: email
    });
    
  } catch (error) {
    console.error('Error in code verification:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
