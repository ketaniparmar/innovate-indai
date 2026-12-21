import { createClient } from '@supabase/supabase-js';
import { z } from "zod";

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

const schema = z.object({
  project_id: z.string(),
  occupancy: z.number().min(0.1).max(1.0),
  arpob: z.number().min(1000).max(50000),
  equity: z.number().min(0).max(1.0),
});

export async function POST(req) {
  try {
    const body = await req.json();
    const { project_id, occupancy, arpob, equity } = schema.parse(body);

    // 1. Fetch exact project capex to anchor the simulation
    const { data: project } = await supabase
      .from('projects')
      .select('financial_data')
      .eq('id', project_id)
      .single();

    const baseCapex = project?.financial_data?.totalCapex || 450000000; 
    const iterations = 1000;
    
    let dscrResults = [];
    let breakEvenHits = 0;

    // 2. Monte Carlo Engine
    for (let i = 0; i < iterations; i++) {
      const occ = randomize(occupancy, 0.2);
      const price = randomize(arpob, 0.15);
      const opex = randomRange(0.55, 0.75); // Operational cost variance
      const interest = randomRange(0.09, 0.13); // Floating interest risk

      const revenue = occ * price * 365;
      const operatingCost = revenue * opex;
      const ebitda = revenue - operatingCost;

      const loan = (1 - equity) * baseCapex;
      const debtService = loan * interest;
      
      const dscr = debtService > 0 ? ebitda / debtService : 99; // Handle 100% equity

      dscrResults.push(dscr);
      if (dscr > 1.2) breakEvenHits++; // 1.2 is the standard bank safety threshold
    }

    // 3. Statistical Aggregation
    const probability = (breakEvenHits / iterations) * 100;
    const avgDscr = average(dscrResults);
    const worstDscr = Math.min(...dscrResults);
    
    // Bucket data for frontend histogram
    const histogram = generateHistogram(dscrResults);

    // 4. Log the simulation run for CRM tracking
    await supabase.from('project_logs').insert([{
      project_id,
      event_name: 'SIMULATION_RUN',
      metadata: { probability, avgDscr }
    }]);

    return new Response(JSON.stringify({ probability, avgDscr, worstDscr, histogram }), { status: 200 });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 400 });
  }
}

// Math Helpers
function randomize(base, variance) {
  return base * (1 + (Math.random() - 0.5) * variance);
}
function randomRange(min, max) {
  return min + Math.random() * (max - min);
}
function average(arr) {
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}
function generateHistogram(data) {
  // Groups 1000 results into 10 clean buckets for Recharts
  const bins = [0, 0.5, 0.8, 1.0, 1.2, 1.5, 2.0, 2.5, 3.0, 4.0];
  let distribution = bins.map(b => ({ range: b.toString(), count: 0 }));
  
  data.forEach(d => {
    let placed = false;
    for (let i = bins.length - 1; i >= 0; i--) {
      if (d >= bins[i]) {
        distribution[i].count++;
        placed = true;
        break;
      }
    }
  });
  return distribution;
}