import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://sscqkmwjmekzizhsrtno.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNzY3FrbXdqbWVreml6aHNydG5vIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQ3MTM3NTUsImV4cCI6MjEwMDI4OTc1NX0.dHgxqzR43IlRUYZWjlMj3WCLm3e-lzyViXBqmd-mNtw';

const supabase = createClient(supabaseUrl, supabaseKey);

async function testConnection() {
  console.log("Checking Supabase connection to: " + supabaseUrl);
  
  // Try to query the products table
  const { data, error } = await supabase.from('products').select('*').limit(1);
  
  if (error) {
    console.error("❌ Connection established, but query failed:");
    console.error(error.message);
    if (error.code === '42P01') {
      console.log("\n💡 The 'products' table does not exist. You need to run the SQL schema in the Supabase Dashboard.");
    }
  } else {
    console.log("✅ Success! Supabase is fully connected.");
    console.log("Products in DB:", data.length);
  }
}

testConnection();
