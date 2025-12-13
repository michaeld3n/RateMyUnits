// Check Supabase Tables
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://moyzkmqfwbpvffpkvggu.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1veXprbXFmd2JwdmZmcGt2Z2d1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI4MzQ5NDEsImV4cCI6MjA3ODQxMDk0MX0.QK0ShoiTRZ7k2rDXKWbsyR-9UkeC8D3QOMYNlbZqfOA';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function checkTables() {
  console.log('🔍 Checking Supabase Database Tables...\n');

  const tables = ['reviews', 'verification_codes', 'units', 'universities'];
  
  for (const table of tables) {
    try {
      console.log(`Checking table: ${table}...`);
      const { data, error, count } = await supabase
        .from(table)
        .select('*', { count: 'exact', head: true });
      
      if (error) {
        console.log(`  ❌ Table "${table}" error:`, error.message);
        if (error.message.includes('does not exist')) {
          console.log(`     → Table needs to be created in Supabase`);
        }
      } else {
        console.log(`  ✅ Table "${table}" exists (${count || 0} rows)`);
      }
    } catch (err) {
      console.log(`  ❌ Unexpected error for "${table}":`, err.message);
    }
    console.log('');
  }
  
  console.log('\n📊 Summary:');
  console.log('If any tables show errors, you need to:');
  console.log('1. Go to Supabase Dashboard → SQL Editor');
  console.log('2. Run the schema.sql file from /supabase/schema.sql');
  console.log('3. Create the Storage bucket "verification-photos"');
}

checkTables();
