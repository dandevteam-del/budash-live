/**
 * Seed runner — populates Supabase with SW Michigan dispensaries
 * Run: SUPABASE_SERVICE_ROLE_KEY=xxx npx tsx src/data/runSeed.ts
 * Requires: VITE_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in env
 */

import { createClient } from '@supabase/supabase-js';
import { SW_MICHIGAN_DISPENSARIES } from './seedDispensaries.js';

const SUPABASE_URL = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || 'https://sgpjawczdwekcdximzsb.supabase.co';
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SERVICE_KEY) {
  console.error('Missing SUPABASE_SERVICE_ROLE_KEY');
  console.error('Get it at: https://supabase.com/dashboard/project/sgpjawczdwekcdximzsb/settings/api');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_KEY);

async function seed() {
  console.log(`Seeding ${SW_MICHIGAN_DISPENSARIES.length} SW Michigan dispensaries...\n`);

  for (const d of SW_MICHIGAN_DISPENSARIES) {
    const row = {
      name: d.name,
      slug: d.slug,
      city: d.city,
      state: d.state,
      postal_code: d.zip,
      address_1: d.address,
      phone: d.phone,
      website: d.website || null,
      latitude: d.lat,
      longitude: d.lng,
      description: d.description,
      hours_json: d.hours,
      recreational_available: d.services.includes('pickup') || d.services.includes('online_ordering'),
      pickup_available: d.services.includes('pickup'),
      delivery_available: d.services.includes('delivery'),
      featured: d.featured,
      status: 'active',
      verification_status: d.verified ? 'verified' : 'unverified',
      claimed: false,
    };

    const { data, error } = await supabase
      .from('dispensaries')
      .upsert(row, { onConflict: 'slug' })
      .select('id, name')
      .single();

    if (error) {
      console.error(`  ✗ ${d.name}: ${error.message}`);
    } else {
      console.log(`  ✓ ${d.name} (${data.id})`);
    }
  }

  console.log('\nSeed complete.');
}

seed().catch(console.error);
