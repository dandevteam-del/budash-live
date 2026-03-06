/**
 * Seed runner — populates Supabase with SW Michigan dispensaries
 * Run: npx tsx src/data/runSeed.ts
 * Requires: VITE_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in env
 */

import { createClient } from '@supabase/supabase-js';
import { SW_MICHIGAN_DISPENSARIES } from './seedDispensaries.js';

const SUPABASE_URL = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SERVICE_KEY) {
  console.error('Missing VITE_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_KEY);

async function seed() {
  console.log(`Seeding ${SW_MICHIGAN_DISPENSARIES.length} SW Michigan dispensaries...`);

  for (const d of SW_MICHIGAN_DISPENSARIES) {
    const dispensaryRow = {
      name: d.name,
      slug: d.slug,
      city: d.city,
      state: d.state,
      zip_code: d.zip,
      address: d.address,
      phone: d.phone,
      website: d.website || null,
      latitude: d.lat,
      longitude: d.lng,
      description: d.description,
      hours: d.hours,
      services: d.services,
      is_verified: d.verified,
      is_featured: d.featured,
    };

    const { data, error } = await supabase
      .from('dispensaries')
      .upsert(dispensaryRow, { onConflict: 'slug' })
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
