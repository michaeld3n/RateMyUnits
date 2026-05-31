// Test Supabase Connection
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://moyzkmqfwbpvffpkvggu.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1veXprbXFmd2JwdmZmcGt2Z2d1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI4MzQ5NDEsImV4cCI6MjA3ODQxMDk0MX0.QK0ShoiTRZ7k2rDXKWbsyR-9UkeC8D3QOMYNlbZqfOA';

console.log('🔍 Testing Supabase Connection...\n');
console.log('URL:', supabaseUrl);
console.log('Key:', supabaseAnonKey.substring(0, 20) + '...\n');

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function testConnection() {
  try {
    console.log('1️⃣ Testing basic connection...');
    const { data, error } = await supabase.from('reviews').select('count');
    
    if (error) {
      console.error('❌ Connection Error:', error.message);
      console.error('Error details:', error);
      
      // Check if tables exist
      console.log('\n2️⃣ Checking if tables exist...');
      const { data: tables, error: tableError } = await supabase
        .from('pg_tables')
        .select('tablename')
        .eq('schemaname', 'public');
      
      if (tableError) {
        console.error('❌ Cannot query tables:', tableError.message);
      } else {
        console.log('✅ Available tables:', tables);
      }
    } else {
      console.log('✅ Connection successful!');
      console.log('Data:', data);
    }
  } catch (err) {
    console.error('❌ Unexpected error:', err);
  }
}

testConnection();
