const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

const connectionString = 'postgresql://postgres:Akshith%40123456@db.sscqkmwjmekzizhsrtno.supabase.co:5432/postgres';

async function initDb() {
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    console.log('Connecting to Supabase...');
    await client.connect();
    
    // Read the schema file from the artifact directory
    const schemaPath = 'C:\\Users\\sprus\\.gemini\\antigravity-ide\\brain\\04d8ca72-0980-4e07-aa40-0d45f7fd9cb9\\supabase_schema.sql';
    const schema = fs.readFileSync(schemaPath, 'utf8');

    console.log('Executing schema...');
    await client.query(schema);
    console.log('Schema executed successfully!');
  } catch (err) {
    console.error('Error executing schema:', err);
  } finally {
    await client.end();
  }
}

initDb();
