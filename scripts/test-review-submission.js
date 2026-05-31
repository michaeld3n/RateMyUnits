// Test full review submission workflow
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://moyzkmqfwbpvffpkvggu.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1veXprbXFmd2JwdmZmcGt2Z2d1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI4MzQ5NDEsImV4cCI6MjA3ODQxMDk0MX0.QK0ShoiTRZ7k2rDXKWbsyR-9UkeC8D3QOMYNlbZqfOA';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function testReviewSubmission() {
  console.log('🧪 Testing Review Submission Workflow...\n');

  // Test data matching your form structure
  const testReview = {
    unit_id: 'buss2000',
    unit_code: 'BUSS2000',
    unit_name: 'Leading and Influencing in Business',
    university_slug: 'usyd',
    
    review_text: 'This is a test review to verify the connection.',
    study_tips: 'Test study tips',
    
    // Academic ratings (6 components)
    rating_lecturer: 4.0,
    rating_difficulty: 3.5,
    rating_workload: 3.0,
    rating_ease_of_grading: 4.0,
    rating_teaching_quality: 4.5,
    rating_support_availability: 4.0,
    
    // Student experience ratings (6 components)
    rating_enjoyment: 4.0,
    rating_stress: 3.0,
    rating_value_for_effort: 4.5,
    rating_career_relevance: 4.0,
    rating_learning_value: 4.5,
    rating_satisfaction: 4.0,
    
    semester_taken: 'Semester 2',
    year_taken: 2024,
    
    display_name: 'Test Student',
    is_anonymous: false,
    user_email: 'test@university.edu.au',
    
    verification_type: 'email',
    is_verified: false,
    
    status: 'pending'
  };

  console.log('1️⃣ Attempting to insert test review...');
  
  try {
    const { data, error } = await supabase
      .from('reviews')
      .insert([testReview])
      .select();
    
    if (error) {
      console.log('❌ Insert failed:', error.message);
      console.log('   Error details:', JSON.stringify(error, null, 2));
      
      if (error.message.includes('permission') || error.message.includes('policy')) {
        console.log('\n⚠️  PERMISSION ISSUE DETECTED!');
        console.log('   Your database has Row Level Security (RLS) enabled.');
        console.log('   You need to add policies to allow insertions.\n');
        console.log('📋 Fix: Run this in Supabase SQL Editor:');
        console.log('----------------------------------------');
        console.log('-- Allow anonymous users to insert reviews');
        console.log('CREATE POLICY "Allow public insert on reviews"');
        console.log('ON reviews FOR INSERT');
        console.log('TO anon');
        console.log('WITH CHECK (true);');
        console.log('');
        console.log('-- Allow anonymous users to read reviews');
        console.log('CREATE POLICY "Allow public read on reviews"');
        console.log('ON reviews FOR SELECT');
        console.log('TO anon');
        console.log('USING (true);');
        console.log('----------------------------------------\n');
      }
    } else {
      console.log('✅ Review inserted successfully!');
      console.log('   Review ID:', data[0].id);
      console.log('   Overall Rating:', data[0].rating_overall);
      
      // Clean up test data
      console.log('\n2️⃣ Cleaning up test review...');
      const { error: deleteError } = await supabase
        .from('reviews')
        .delete()
        .eq('id', data[0].id);
      
      if (deleteError) {
        console.log('⚠️  Could not delete test review:', deleteError.message);
      } else {
        console.log('✅ Test review deleted');
      }
      
      console.log('\n🎉 SUCCESS! Your Supabase connection is working perfectly!');
    }
  } catch (err) {
    console.log('❌ Unexpected error:', err.message);
  }
}

testReviewSubmission();
