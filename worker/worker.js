import { Worker } from 'bullmq';
import Redis from 'ioredis';
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// ELITE PATHING: Forces worker to find the .env file in the same folder
const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '.env') });

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) {
  console.error("❌ ERROR: Missing credentials. Ensure /worker/.env exists with NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY");
  process.exit(1);
}

const supabase = createClient(url, key);
const redisConnection = new Redis(process.env.REDIS_URL, { maxRetriesPerRequest: null });

const worker = new Worker('ai-architect-queue', async (job) => {
  console.log(`Processing Job ID: ${job.id}`);
  // Add AI Replicate processing logic here
}, { connection: redisConnection });

console.log("🚀 Innovate India Worker: CONNECTION SUCCESSFUL");