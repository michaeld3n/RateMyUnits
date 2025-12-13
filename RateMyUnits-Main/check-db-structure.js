// Check current database structure
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://moyzkmqfwbpvffpkvggu.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1veXprbXFmd2JwdmZmcGt2Z2d1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI4MzQ5NDEsImV4cCI6MjA3ODQxMDk0MX0.QK0ShoiTRZ7k2rDXKWbsyR-9UkeC8D3QOMYNlbZqfOA';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function checkDBStructure() {
  console.log('🔍 Checking current database structure...\n');

  try {
    // Check reviews table columns
    const { data: reviewData, error: reviewError } = await supabase
      .from('reviews')
      .select('*')
      .limit(0);
    
    if (reviewError) {
      console.log('❌ Error checking reviews table:', reviewError.message);
    } else {
      console.log('✅ Reviews table exists');
    }

    // Try to test if photo verification columns exist
    console.log('\n🔍 Testing for photo verification support...');
    
    const { data: testData, error: testError } = await supabase
      .from('reviews')
      .select('verification_photo_url, photo_deleted_at, verification_type')
      .limit(1);
    
    if (testError) {
      if (testError.message.includes('column') && testError.message.includes('does not exist')) {
        console.log('⚠️  OLD SCHEMA DETECTED!');
        console.log('   Photo verification columns are MISSING.');
        console.log('   You need to run schema-final.sql\n');
        console.log('📋 Action Required:');
        console.log('   1. Go to Supabase Dashboard → SQL Editor');
        console.log('   2. Run this command first to drop old tables:');
        console.log('      DROP TABLE IF EXISTS reviews CASCADE;');
        console.log('      DROP TABLE IF EXISTS verification_codes CASCADE;');
        console.log('      DROP TABLE IF EXISTS units CASCADE;');
        console.log('      DROP TABLE IF EXISTS universities CASCADE;');
        console.log('   3. Then copy and run: supabase/schema-final.sql');
      } else {
        console.log('❌ Unexpected error:', testError.message);
      }
    } else {
      console.log('✅ NEW SCHEMA DETECTED!');
      console.log('   Photo verification columns exist.');
      console.log('   Your database is up to date!');
    }
    
  } catch (err) {
    console.log('❌ Unexpected error:', err.message);
  }
}

checkDBStructure();
