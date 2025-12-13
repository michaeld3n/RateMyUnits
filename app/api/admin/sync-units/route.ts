import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { allUnits } from '@/lib/units-data';

/**
 * Admin API: Sync Units from TypeScript files to Supabase
 * 
 * This automatically:
 * 1. Reads all units from usyd-units.ts, uoa-units.ts, etc.
 * 2. Gets university UUIDs from database
 * 3. Inserts/updates units in Supabase
 * 
 * Call this endpoint whenever you add new units to .ts files
 * 
 * Usage: 
 * - POST http://localhost:3001/api/admin/sync-units (sync all)
 * - POST http://localhost:3001/api/admin/sync-units?university=usyd (sync specific university)
 */
export async function POST(request: NextRequest) {
  try {
    console.log('🔄 Starting unit sync...');
    
    // Initialize Supabase client
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    console.log('📊 Supabase URL:', supabaseUrl ? `${supabaseUrl.substring(0, 30)}...` : 'Missing');
    console.log('🔑 Supabase Key:', supabaseKey ? `${supabaseKey.substring(0, 20)}...` : 'Missing');

    if (!supabaseUrl || !supabaseKey) {
      throw new Error('Supabase credentials not configured. Check .env.local file.');
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    // Test connection first
    console.log('🔌 Testing Supabase connection...');
    const { data: testData, error: testError } = await supabase
      .from('universities')
      .select('slug, name')
      .limit(1);

    if (testError) {
      console.error('❌ Connection test failed:', testError);
      throw new Error(`Supabase connection failed: ${testError.message}`);
    }

    console.log('✅ Connection successful! Found universities:', testData);

    // Get university filter from query params
    const searchParams = request.nextUrl.searchParams;
    const universitySlug = searchParams.get('university');

    console.log('🎓 University filter:', universitySlug || 'all');

    // Filter units if university specified
    const unitsToSync = universitySlug && universitySlug !== 'all'
      ? allUnits.filter(unit => unit.universitySlug === universitySlug)
      : allUnits;

    console.log(`📚 Units to sync: ${unitsToSync.length}`);

    if (unitsToSync.length === 0) {
      return NextResponse.json({
        success: false,
        error: 'No units found to sync'
      }, { status: 400 });
    }

    // Group by university
    const universitySlugs = [...new Set(unitsToSync.map(u => u.universitySlug))];
    console.log('🏛️ Universities to sync:', universitySlugs);

    let totalInserted = 0;
    const summary: any[] = [];
    const errors: any[] = [];

    // Sync each university
    for (const slug of universitySlugs) {
      console.log(`\n🔄 Syncing ${slug}...`);
      
      // Get university ID
      const { data: university, error: uniError } = await supabase
        .from('universities')
        .select('id, name')
        .eq('slug', slug)
        .single();

      if (uniError || !university) {
        const errorMsg = `University not found: ${slug}`;
        console.error('❌', errorMsg, uniError);
        errors.push({ university: slug, error: errorMsg, details: uniError });
        continue;
      }

      console.log(`✅ Found university: ${university.name} (${university.id})`);

      // Get units for this university
      const universityUnits = unitsToSync.filter(u => u.universitySlug === slug);
      console.log(`📚 Units for ${slug}: ${universityUnits.length}`);

      // Prepare units data for insert
      const unitsData = universityUnits.map(unit => ({
        university_id: university.id,
        code: unit.code,
        name: unit.name
      }));

      console.log(`📝 Sample unit data:`, unitsData[0]);

      // Insert in batches of 100 (increased from 50)
      let inserted = 0;
      const batchSize = 100;
      
      for (let i = 0; i < unitsData.length; i += batchSize) {
        const batch = unitsData.slice(i, i + batchSize);
        const batchNum = Math.floor(i/batchSize) + 1;
        const totalBatches = Math.ceil(unitsData.length / batchSize);
        
        console.log(`📦 Inserting batch ${batchNum}/${totalBatches}: ${batch.length} units (${i + 1}-${i + batch.length} of ${unitsData.length})`);
        
        const { data, error: insertError } = await supabase
          .from('units')
          .upsert(batch, {
            onConflict: 'university_id,code',
            ignoreDuplicates: false
          })
          .select('id');

        if (insertError) {
          console.error(`❌ Batch ${batchNum} failed:`, insertError);
          console.error(`❌ Sample unit from failed batch:`, batch[0]);
          errors.push({
            university: slug,
            batch: batchNum,
            error: insertError.message,
            details: insertError,
            sampleUnit: batch[0]
          });
          // Continue with next batch instead of stopping
        } else {
          const batchCount = data?.length || batch.length;
          inserted += batchCount;
          console.log(`✅ Batch ${batchNum}/${totalBatches} inserted: ${batchCount} units`);
        }
      }
      
      console.log(`📊 ${slug} Summary: Inserted ${inserted} out of ${unitsData.length} total units`);

      totalInserted += inserted;
      summary.push({
        university: slug,
        name: university.name,
        units: inserted,
        total: universityUnits.length
      });

      console.log(`✅ ${slug} complete: ${inserted}/${universityUnits.length} units`);
    }

    console.log('\n🎉 Sync complete!');
    console.log(`📊 Total inserted: ${totalInserted}`);
    console.log(`❌ Errors: ${errors.length}`);

    return NextResponse.json({
      success: totalInserted > 0,
      message: `Synced ${totalInserted} units across ${universitySlugs.length} universities`,
      totalInserted,
      summary,
      errors: errors.length > 0 ? errors : undefined
    });

  } catch (error: any) {
    console.error('❌ FATAL ERROR in sync-units POST:', error);
    console.error('Stack trace:', error.stack);
    
    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to sync units',
      details: error.toString(),
      stack: error.stack
    }, { status: 500 });
  }
}

// GET endpoint to check sync status
export async function GET(request: NextRequest) {
  try {
    // Initialize Supabase
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseKey) {
      throw new Error('Supabase credentials not configured');
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    // Count units in database
    const { count: unitsInDB, error } = await supabase
      .from('units')
      .select('*', { count: 'exact', head: true });

    if (error) throw error;

    // Count units in files
    const unitsInFiles = allUnits.length;

    // Get universities with unit counts
    const { data: universities, error: uniError } = await supabase
      .from('universities')
      .select('id, slug, name');

    if (uniError) throw uniError;

    // Get count per university
    const universityStatus = await Promise.all(
      (universities || []).map(async (uni: any) => {
        const { count } = await supabase
          .from('units')
          .select('*', { count: 'exact', head: true })
          .eq('university_id', uni.id);

        const unitsForThisUni = allUnits.filter(u => u.universitySlug === uni.slug);

        return {
          slug: uni.slug,
          name: uni.name,
          unitsInFiles: unitsForThisUni.length,
          unitsInDB: count || 0,
          synced: count === unitsForThisUni.length
        };
      })
    );

    return NextResponse.json({
      unitsInFiles,
      unitsInDB: unitsInDB || 0,
      needsSync: unitsInDB !== unitsInFiles,
      universities: universityStatus
    });
  } catch (error: any) {
    console.error('❌ Error in sync-units GET:', error);
    return NextResponse.json({
      error: error.message || 'Failed to check sync status',
      details: error.toString()
    }, { status: 500 });
  }
}
