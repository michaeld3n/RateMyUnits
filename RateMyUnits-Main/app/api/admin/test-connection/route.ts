import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function GET() {
  const results: any = {
    timestamp: new Date().toISOString(),
    checks: []
  };

  try {
    // Check 1: Environment variables
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    results.checks.push({
      name: 'Environment Variables',
      status: supabaseUrl && supabaseKey ? 'PASS' : 'FAIL',
      details: {
        urlSet: !!supabaseUrl,
        keySet: !!supabaseKey,
        url: supabaseUrl ? `${supabaseUrl.substring(0, 30)}...` : 'Not set'
      }
    });

    if (!supabaseUrl || !supabaseKey) {
      return NextResponse.json({ ...results, overall: 'FAIL' }, { status: 500 });
    }

    // Check 2: Create client
    let supabase;
    try {
      supabase = createClient(supabaseUrl, supabaseKey);
      results.checks.push({
        name: 'Supabase Client Creation',
        status: 'PASS'
      });
    } catch (error: any) {
      results.checks.push({
        name: 'Supabase Client Creation',
        status: 'FAIL',
        error: error.message
      });
      return NextResponse.json({ ...results, overall: 'FAIL' }, { status: 500 });
    }

    // Check 3: Test connection
    try {
      const { data, error } = await supabase
        .from('universities')
        .select('*')
        .limit(1);

      if (error) throw error;

      results.checks.push({
        name: 'Database Connection',
        status: 'PASS',
        details: {
          universitiesFound: data?.length || 0
        }
      });
    } catch (error: any) {
      results.checks.push({
        name: 'Database Connection',
        status: 'FAIL',
        error: error.message,
        hint: error.hint
      });
      return NextResponse.json({ ...results, overall: 'FAIL' }, { status: 500 });
    }

    // Check 4: Count universities
    try {
      const { data: universities, error } = await supabase
        .from('universities')
        .select('slug, name');

      if (error) throw error;

      results.checks.push({
        name: 'Universities Table',
        status: universities && universities.length > 0 ? 'PASS' : 'WARN',
        details: {
          count: universities?.length || 0,
          universities: universities?.map((u: any) => u.slug) || []
        }
      });
    } catch (error: any) {
      results.checks.push({
        name: 'Universities Table',
        status: 'FAIL',
        error: error.message
      });
    }

    // Check 5: Count units
    try {
      const { count, error } = await supabase
        .from('units')
        .select('*', { count: 'exact', head: true });

      if (error) throw error;

      results.checks.push({
        name: 'Units Table',
        status: 'PASS',
        details: {
          count: count || 0
        }
      });
    } catch (error: any) {
      results.checks.push({
        name: 'Units Table',
        status: 'FAIL',
        error: error.message
      });
    }

    // Check 6: Test insert permission
    try {
      const testUnit = {
        university_id: '00000000-0000-0000-0000-000000000000', // Fake UUID
        code: 'TEST999',
        name: 'Test Unit'
      };

      const { error } = await supabase
        .from('units')
        .insert(testUnit)
        .select();

      // We expect this to fail with foreign key error, not permission error
      if (error) {
        if (error.message.includes('foreign key') || error.message.includes('violates')) {
          results.checks.push({
            name: 'Insert Permission',
            status: 'PASS',
            details: 'RLS policies allow insert (failed on FK constraint as expected)'
          });
        } else if (error.message.includes('policy') || error.message.includes('permission')) {
          results.checks.push({
            name: 'Insert Permission',
            status: 'FAIL',
            error: 'RLS policy blocking inserts',
            details: error.message
          });
        } else {
          results.checks.push({
            name: 'Insert Permission',
            status: 'UNKNOWN',
            error: error.message
          });
        }
      } else {
        // If it succeeded, we need to delete it
        await supabase.from('units').delete().eq('code', 'TEST999');
        results.checks.push({
          name: 'Insert Permission',
          status: 'PASS',
          details: 'Successfully inserted test unit (then deleted)'
        });
      }
    } catch (error: any) {
      results.checks.push({
        name: 'Insert Permission',
        status: 'FAIL',
        error: error.message
      });
    }

    const failedChecks = results.checks.filter((c: any) => c.status === 'FAIL').length;
    results.overall = failedChecks === 0 ? 'PASS' : 'FAIL';
    results.summary = `${results.checks.length - failedChecks}/${results.checks.length} checks passed`;

    return NextResponse.json(results, {
      status: failedChecks === 0 ? 200 : 500
    });

  } catch (error: any) {
    return NextResponse.json({
      ...results,
      overall: 'FATAL',
      fatalError: error.message,
      stack: error.stack
    }, { status: 500 });
  }
}
