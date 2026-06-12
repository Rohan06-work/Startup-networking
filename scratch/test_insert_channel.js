const fs = require('fs');
const path = require('path');

// Parse .env.local
const envPath = path.resolve(__dirname, '../.env.local');
const envConfig = {};
try {
  const fileContent = fs.readFileSync(envPath, 'utf8');
  fileContent.split('\n').forEach(line => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) return;
    const parts = trimmed.split('=');
    const key = parts[0].trim();
    const val = parts.slice(1).join('=').trim();
    envConfig[key] = val.replace(/^["']|["']$/g, '');
  });
} catch (e) {
  console.error("Error reading .env.local:", e.message);
  process.exit(1);
}

const supabaseUrl = envConfig.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = envConfig.SUPABASE_SERVICE_ROLE_KEY;
const anonKey = envConfig.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !serviceKey || !anonKey) {
  console.error("Missing credentials in .env.local");
  process.exit(1);
}

async function testInsert() {
  console.log("Supabase URL:", supabaseUrl);
  console.log("Service Key (first 10 chars):", serviceKey.substring(0, 10) + "...");
  console.log("Anon Key (first 10 chars):", anonKey.substring(0, 10) + "...");

  // Test inserting via service key (REST API)
  const testSlug = `test-channel-${Math.random().toString(36).substring(2, 6)}`;
  console.log(`\n1. Trying to insert channel with SERVICE KEY (REST API) using slug: ${testSlug}`);
  try {
    const url = `${supabaseUrl}/rest/v1/channels`;
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'apikey': serviceKey,
        'Authorization': `Bearer ${serviceKey}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=representation'
      },
      body: JSON.stringify({
        name: `Test Admin Channel`,
        slug: testSlug,
        description: `Test description`,
        category: `General`,
        is_private: false
      })
    });

    console.log("Response Status:", res.status);
    const text = await res.text();
    console.log("Response Body:", text);
  } catch (e) {
    console.error("Service key insert failed:", e.message);
  }

  // Test inserting via anon key (REST API)
  const testSlug2 = `test-channel-${Math.random().toString(36).substring(2, 6)}`;
  console.log(`\n2. Trying to insert channel with ANON KEY (REST API) using slug: ${testSlug2}`);
  try {
    const url = `${supabaseUrl}/rest/v1/channels`;
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'apikey': anonKey,
        'Authorization': `Bearer ${anonKey}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=representation'
      },
      body: JSON.stringify({
        name: `Test Anon Channel`,
        slug: testSlug2,
        description: `Test description`,
        category: `General`,
        is_private: false
      })
    });

    console.log("Response Status:", res.status);
    const text = await res.text();
    console.log("Response Body:", text);
  } catch (e) {
    console.error("Anon key insert failed:", e.message);
  }
}

testInsert().catch(err => {
  console.error("Test script failed:", err);
});
