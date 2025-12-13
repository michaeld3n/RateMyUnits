// Check Supabase Storage
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://moyzkmqfwbpvffpkvggu.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1veXprbXFmd2JwdmZmcGt2Z2d1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI4MzQ5NDEsImV4cCI6MjA3ODQxMDk0MX0.QK0ShoiTRZ7k2rDXKWbsyR-9UkeC8D3QOMYNlbZqfOA';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function checkStorage() {
  console.log('🗄️  Checking Supabase Storage...\n');

  try {
    const { data: buckets, error } = await supabase.storage.listBuckets();
    
    if (error) {
      console.log('❌ Error listing buckets:', error.message);
      return;
    }
    
    console.log(`Found ${buckets.length} storage bucket(s):\n`);
    
    buckets.forEach(bucket => {
      console.log(`  📦 ${bucket.name}`);
      console.log(`     - Public: ${bucket.public ? 'Yes' : 'No'}`);
      console.log(`     - Created: ${new Date(bucket.created_at).toLocaleDateString()}`);
      console.log('');
    });
    
    const hasVerificationPhotos = buckets.some(b => b.name === 'verification-photos');
    
    if (!hasVerificationPhotos) {
      console.log('\n⚠️  Warning: "verification-photos" bucket not found!');
      console.log('You need to create it:');
      console.log('1. Go to Supabase Dashboard → Storage');
      console.log('2. Click "New Bucket"');
      console.log('3. Name: verification-photos');
      console.log('4. Public: No (keep private)');
      console.log('5. Set policies as needed');
    } else {
      console.log('✅ "verification-photos" bucket exists!');
    }
  } catch (err) {
    console.log('❌ Unexpected error:', err.message);
  }
}

checkStorage();
