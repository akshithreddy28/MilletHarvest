import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://sscqkmwjmekzizhsrtno.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNzY3FrbXdqbWVreml6aHNydG5vIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQ3MTM3NTUsImV4cCI6MjEwMDI4OTc1NX0.dHgxqzR43IlRUYZWjlMj3WCLm3e-lzyViXBqmd-mNtw';

const supabase = createClient(supabaseUrl, supabaseKey);

async function test() {
  console.log("Fetching all products...");
  const { data, error } = await supabase.from('products').select('*');
  if (error) {
    console.error(error);
  } else {
    console.log(`Found ${data.length} products:`);
    console.log(JSON.stringify(data, null, 2));
  }
}

test();
