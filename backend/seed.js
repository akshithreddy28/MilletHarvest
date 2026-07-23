const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

const connectionString = 'postgresql://postgres:Akshith%40123456@db.sscqkmwjmekzizhsrtno.supabase.co:5432/postgres';

async function seedDatabase() {
  console.log('Connecting to Supabase...');
  const client = new Client({
    connectionString,
  });

  try {
    await client.connect();
    console.log('Connected! Reading schema file...');
    
    // Path to the schema file we generated earlier
    const schemaPath = 'C:\\Users\\sprus\\.gemini\\antigravity-ide\\brain\\04d8ca72-0980-4e07-aa40-0d45f7fd9cb9\\supabase_schema.sql';
    const sql = fs.readFileSync(schemaPath, 'utf8');

    console.log('Executing schema and seed data...');
    await client.query(sql);
    
    console.log('✅ Successfully seeded the database! You should now see products in the shop.');
  } catch (err) {
    console.error('❌ Error executing schema:', err.message);
  } finally {
    await client.end();
  }
}

seedDatabase();
