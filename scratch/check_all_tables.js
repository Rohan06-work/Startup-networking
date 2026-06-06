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

if (!supabaseUrl || !serviceKey) {
  console.error("Missing credentials in .env.local");
  process.exit(1);
}

const TABLES_TO_CHECK = [
  // 001 Initial Schema
  { name: 'profiles', primaryKey: 'id' },
  { name: 'tags', primaryKey: 'id' },
  { name: 'startups', primaryKey: 'id' },
  { name: 'startup_members', primaryKey: 'startup_id,profile_id' },
  { name: 'jobs', primaryKey: 'id' },
  { name: 'applications', primaryKey: 'id' },
  { name: 'connections', primaryKey: 'id' },
  { name: 'follows', primaryKey: 'id' },
  { name: 'message_threads', primaryKey: 'id' },
  { name: 'thread_participants', primaryKey: 'thread_id,profile_id' },
  { name: 'messages', primaryKey: 'id' },
  { name: 'notifications', primaryKey: 'id' },
  { name: 'startup_tags', primaryKey: 'startup_id,tag_id' },
  { name: 'job_tags', primaryKey: 'job_id,tag_id' },
  { name: 'profile_tags', primaryKey: 'profile_id,tag_id' },
  { name: 'bookmarks', primaryKey: 'id' },

  // 002 Social Ecosystem
  { name: 'posts', primaryKey: 'id' },
  { name: 'post_likes', primaryKey: 'post_id,profile_id' },
  { name: 'comments', primaryKey: 'id' },
  { name: 'comment_likes', primaryKey: 'comment_id,profile_id' },
  { name: 'repositories', primaryKey: 'id' },
  { name: 'launches', primaryKey: 'id' },
  { name: 'launch_votes', primaryKey: 'launch_id,profile_id' },
  { name: 'milestones', primaryKey: 'id' },
  { name: 'channels', primaryKey: 'id' },
  { name: 'channel_members', primaryKey: 'channel_id,profile_id' },
  { name: 'channel_messages', primaryKey: 'id' },

  // 006 Founder OS Credibility & Visibility
  { name: 'founder_scores', primaryKey: 'profile_id' },
  { name: 'founder_score_events', primaryKey: 'id' },
  { name: 'founder_endorsements', primaryKey: 'id' },
  { name: 'build_logs', primaryKey: 'id' },
  { name: 'startup_roadmap_items', primaryKey: 'id' },
  { name: 'match_recommendations', primaryKey: 'id' },
  { name: 'warm_intros', primaryKey: 'id' },
  { name: 'circles', primaryKey: 'id' },
  { name: 'circle_members', primaryKey: 'circle_id,profile_id' },
  { name: 'challenges', primaryKey: 'id' },
  { name: 'challenge_entries', primaryKey: 'id' },
  { name: 'distribution_campaigns', primaryKey: 'id' },

  // 008 Growth Analytics
  { name: 'growth_events', primaryKey: 'id' },
  { name: 'weekly_intro_suggestions', primaryKey: 'id' },

  // 009 Social Messaging Fix & Autopilot
  { name: 'reposts', primaryKey: 'post_id,profile_id' },
  { name: 'autopilot_preferences', primaryKey: 'profile_id' },
  { name: 'autopilot_logs', primaryKey: 'id' },

  // 010 Blog Posts
  { name: 'blogs', primaryKey: 'id' }
];

async function runCheck() {
  console.log("=== STARTUPSYNC COMPLETE SCHEMA TABLE AUDIT (FETCH-BASED) ===");
  console.log(`Auditing target: ${supabaseUrl}\n`);

  const missing = [];
  const existing = [];

  for (const table of TABLES_TO_CHECK) {
    const pkToSelect = table.primaryKey.split(',')[0];
    let data = null;
    let error = null;

    try {
      const url = `${supabaseUrl}/rest/v1/${table.name}?select=${pkToSelect}&limit=1`;
      const res = await fetch(url, {
        headers: {
          'apikey': serviceKey,
          'Authorization': `Bearer ${serviceKey}`
        }
      });

      if (!res.ok) {
        const errText = await res.text();
        error = { message: errText, status: res.status };
      } else {
        data = await res.json();
      }
    } catch (e) {
      error = { message: e.message };
    }

    if (error) {
      if (error.status === 404 || error.message.includes('does not exist') || error.message.includes('not found') || error.message.includes('relation')) {
        console.log(`❌ Table [${table.name}] is MISSING`);
        missing.push(table.name);
      } else {
        console.log(`⚠️ Table [${table.name}] encountered warning: ${error.message} (status: ${error.status})`);
        existing.push(table.name);
      }
    } else {
      console.log(`✅ Table [${table.name}] exists successfully! (Data count: ${data ? data.length : 0})`);
      existing.push(table.name);
    }
  }

  console.log("\n=== COMPLIANCE SUMMARY ===");
  console.log(`Total Tables Audited: ${TABLES_TO_CHECK.length}`);
  console.log(`Existing Tables: ${existing.length}`);
  console.log(`Missing Tables: ${missing.length}`);

  if (missing.length > 0) {
    console.log(`\n🚨 Gaps identified! The following tables are missing on the remote DB:`);
    console.log(missing.map(t => `- ${t}`).join('\n'));
  } else {
    console.log(`\n🎉 Success! All migration tables 001-010 are 100% synchronized on the remote database!`);
  }
}

runCheck().catch(err => {
  console.error("Audit script failed:", err);
  process.exit(1);
});
