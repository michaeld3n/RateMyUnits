// Script to insert test reviews for BUSS1000 into Supabase
// Run with: NEXT_PUBLIC_SUPABASE_URL=your_url NEXT_PUBLIC_SUPABASE_ANON_KEY=your_key node scripts/insert-test-reviews.js
// Or set environment variables in your shell first

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Try to read from .env.local file
let supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
let supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  try {
    const envPath = path.join(__dirname, '..', '.env.local');
    const envContent = fs.readFileSync(envPath, 'utf8');
    envContent.split('\n').forEach(line => {
      const match = line.match(/^([^=]+)=(.*)$/);
      if (match) {
        const key = match[1].trim();
        const value = match[2].trim();
        if (key === 'NEXT_PUBLIC_SUPABASE_URL') supabaseUrl = value;
        if (key === 'NEXT_PUBLIC_SUPABASE_ANON_KEY') supabaseAnonKey = value;
      }
    });
  } catch (err) {
    console.error('Could not read .env.local file');
  }
}

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ Missing Supabase credentials in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function insertTestReviews() {
  try {
    console.log('🔍 Finding BUSS1000 unit...');
    
    // First, find or create the BUSS1000 unit
    const { data: unit, error: unitError } = await supabase
      .from('units')
      .select('id')
      .eq('code', 'BUSS1000')
      .single();

    if (unitError) {
      console.error('❌ Error finding unit:', unitError);
      
      // Try to insert the unit first
      console.log('📝 Creating BUSS1000 unit entry...');
      const { data: university } = await supabase
        .from('universities')
        .select('id')
        .eq('slug', 'usyd')
        .single();
      
      if (!university) {
        console.error('❌ USYD university not found');
        return;
      }

      const { data: newUnit, error: createError } = await supabase
        .from('units')
        .insert({
          university_id: university.id,
          code: 'BUSS1000',
          name: 'Future of Business',
          faculty: 'Business School',
          level: 'Undergraduate',
          credit_points: 6
        })
        .select()
        .single();

      if (createError) {
        console.error('❌ Error creating unit:', createError);
        return;
      }

      console.log('✅ Created BUSS1000 unit');
      unit = { id: newUnit.id };
    }

    const unitId = unit.id;
    console.log(`✅ Found BUSS1000 with ID: ${unitId}`);

    // Define 3 test reviews
    const reviews = [
      {
        unit_id: unitId,
        overall_rating: 4.5,
        instructional_clarity: 4.5,
        workload: 3.5,
        difficulty: 3.0,
        assessment_fairness: 4.0,
        support_access: 4.5,
        value_for_effort: 4.5,
        enjoyment: 4.0,
        stress: 4.0,
        career_relevance: 5.0,
        learning_value: 4.5,
        satisfaction: 4.5,
        review_text: 'This unit provides an excellent introduction to business fundamentals. The lecturers are engaging and the content is very relevant to real-world applications. The workload is manageable if you stay on top of weekly readings. Group project was well-structured and taught valuable teamwork skills.',
        study_tips: 'Start the group project early and communicate regularly with your team. Make sure to attend tutorials as they really help clarify the lecture content. The textbook is useful but you can get by with lecture slides if budget is tight.',
        semester: 'Semester 1',
        year: 2024,
        display_name: 'Alex M.',
        status: 'approved',
        like_count: 24,
        dislike_count: 2,
        created_at: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        unit_id: unitId,
        overall_rating: 3.0,
        instructional_clarity: 3.0,
        workload: 2.5,
        difficulty: 3.5,
        assessment_fairness: 3.0,
        support_access: 2.5,
        value_for_effort: 3.0,
        enjoyment: 2.5,
        stress: 3.0,
        career_relevance: 3.5,
        learning_value: 3.5,
        satisfaction: 3.0,
        review_text: "Decent introductory unit but nothing spectacular. Some lectures were interesting while others felt a bit dry. The group project can be hit or miss depending on your team. Assessments were fair but the final exam was quite challenging. Overall, it's a necessary unit for the major but don't expect to be blown away.",
        study_tips: "Form your group early with people you trust. Don't leave the case study analysis until the last minute - it takes longer than you think. Past papers are your best friend for exam prep.",
        semester: 'Semester 2',
        year: 2024,
        display_name: 'Jordan K.',
        status: 'approved',
        like_count: 12,
        dislike_count: 8,
        created_at: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        unit_id: unitId,
        overall_rating: 2.5,
        instructional_clarity: 2.0,
        workload: 2.0,
        difficulty: 4.0,
        assessment_fairness: 2.5,
        support_access: 2.0,
        value_for_effort: 2.5,
        enjoyment: 2.0,
        stress: 2.5,
        career_relevance: 3.0,
        learning_value: 3.0,
        satisfaction: 2.5,
        review_text: 'Honestly found this unit quite disappointing. The lectures were often disorganized and the tutors seemed unprepared. Heavy workload with unclear expectations for assignments. The group project was frustrating due to poor coordination guidelines. Some useful content but delivery could be much better.',
        study_tips: "Try to find good group members early - this makes or breaks the experience. Utilize consultation hours even though they're limited. Read ahead before lectures as they move quite fast.",
        semester: 'Semester 1',
        year: 2024,
        display_name: 'Sam T.',
        status: 'approved',
        like_count: 7,
        dislike_count: 15,
        created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
      }
    ];

    console.log('📝 Inserting 3 test reviews...');
    
    const { data: insertedReviews, error: insertError } = await supabase
      .from('reviews')
      .insert(reviews)
      .select();

    if (insertError) {
      console.error('❌ Error inserting reviews:', insertError);
      return;
    }

    console.log('✅ Successfully inserted 3 reviews!');
    console.log('\n📊 Review Details:');
    insertedReviews.forEach((review, index) => {
      console.log(`\nReview ${index + 1}:`);
      console.log(`  - Name: ${review.display_name}`);
      console.log(`  - Rating: ${review.overall_rating}/5`);
      console.log(`  - Likes: ${review.like_count}, Dislikes: ${review.dislike_count}`);
      console.log(`  - Semester: ${review.semester} ${review.year}`);
    });

    console.log('\n✅ Done! You can now view these reviews at:');
    console.log('   http://localhost:3000/university/usyd/unit/buss1000');
    
  } catch (error) {
    console.error('❌ Unexpected error:', error);
  }
}

insertTestReviews();
