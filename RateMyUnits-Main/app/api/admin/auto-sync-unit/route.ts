import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { allUnits } from '@/lib/units-data';

/**
 * Auto-sync missing unit to Supabase
 * 
 * This is called when a unit page is loaded but the unit doesn't exist in DB.
 * It will automatically create the unit from the .ts file data.
 * 
 * This means you NEVER have to manually add units to the database!
 */
export async function POST(request: NextRequest) {
  try {
    if (!supabase) {
      return NextResponse.json(
        { error: 'Supabase not configured' },
        { status: 500 }
      );
    }

    const { unitCode, universitySlug } = await request.json();

    if (!unitCode || !universitySlug) {
      return NextResponse.json(
        { error: 'Missing unitCode or universitySlug' },
        { status: 400 }
      );
    }

    console.log(`🔍 Auto-syncing unit: ${unitCode} for ${universitySlug}`);

    // Find unit in TypeScript files
    const unitData = allUnits.find(
      u => u.code === unitCode && u.universitySlug === universitySlug
    );

    if (!unitData) {
      return NextResponse.json(
        { 
          error: 'Unit not found in data files',
          message: `${unitCode} for ${universitySlug} doesn't exist in your .ts files. Add it to lib/data/${universitySlug}-units.ts first.`
        },
        { status: 404 }
      );
    }

    // Get university UUID
    const { data: university, error: uniError } = await supabase
      .from('universities')
      .select('id')
      .eq('slug', universitySlug)
      .single();

    if (uniError || !university) {
      return NextResponse.json(
        { 
          error: 'University not found',
          message: `University with slug '${universitySlug}' not found in database. Add it to universities table first.`
        },
        { status: 404 }
      );
    }

    // Check if unit already exists
    const { data: existingUnit, error: checkError } = await supabase
      .from('units')
      .select('id, code')
      .eq('university_id', university.id)
      .eq('code', unitCode)
      .maybeSingle();

    if (checkError) {
      console.error('Error checking existing unit:', checkError);
    }

    if (existingUnit) {
      console.log(`✅ Unit ${unitCode} already exists, skipping`);
      return NextResponse.json({
        success: true,
        message: 'Unit already exists',
        unit: existingUnit,
        created: false
      });
    }

    // Insert the unit (only required fields, let defaults handle the rest)
    const { data: newUnit, error: insertError } = await supabase
      .from('units')
      .insert({
        university_id: university.id,
        code: unitData.code,
        name: unitData.name,
        level: 'Undergraduate',
        faculty: unitData.faculty || null
        // All rating fields have DEFAULT 0 in schema
      })
      .select()
      .single();

    if (insertError) {
      console.error('Error inserting unit:', insertError);
      return NextResponse.json(
        { error: 'Failed to create unit', details: insertError },
        { status: 500 }
      );
    }

    console.log(`✅ Auto-created unit: ${unitCode}`);

    return NextResponse.json({
      success: true,
      message: 'Unit created successfully',
      unit: newUnit,
      created: true
    });

  } catch (error) {
    console.error('Error in auto-sync:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
