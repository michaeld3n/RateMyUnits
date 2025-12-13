import { NextResponse } from 'next/server';

/**
 * Admin Authentication API
 * 
 * This endpoint validates admin passwords server-side,
 * so the password is never exposed in client-side code.
 * 
 * In production, replace this with proper authentication
 * like Supabase Auth with role-based access control.
 */

// Store password in environment variable for production
// For development, we use a default password
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'RateMyUnits2025!';

export async function POST(request: Request) {
  try {
    const { password } = await request.json();

    if (!password) {
      return NextResponse.json(
        { success: false, message: 'Password is required' },
        { status: 400 }
      );
    }

    // Check password server-side
    if (password === ADMIN_PASSWORD) {
      // In production, you'd generate a JWT token here
      // For now, we just return success
      return NextResponse.json({
        success: true,
        message: 'Authentication successful',
        // In production, include a JWT token:
        // token: generateJWT({ role: 'admin' })
      });
    } else {
      // Add a small delay to prevent brute force attacks
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      return NextResponse.json(
        { success: false, message: 'Incorrect password' },
        { status: 401 }
      );
    }
  } catch (error) {
    console.error('Admin auth error:', error);
    return NextResponse.json(
      { success: false, message: 'Authentication failed' },
      { status: 500 }
    );
  }
}
