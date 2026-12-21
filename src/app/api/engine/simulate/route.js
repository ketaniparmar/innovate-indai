import { runWarSimulation } from '@/engine/warSimulatorEngine';

export async function POST(req) {
  try {
    const body = await req.json();
    const result = runWarSimulation(body);
    return new Response(JSON.stringify(result), { status: 200 });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
}