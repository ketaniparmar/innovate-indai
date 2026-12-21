export const dynamic = 'force-dynamic';
import { supabase } from '@/lib/supabase';
import OpenAI from 'openai';
import { z } from 'zod';

const schema = z.object({
  project_id: z.string().uuid(),
  userMessage: z.string().max(500).optional(),
});

export async function POST(req) {
  try {
    // ✅ MOVE IT HERE (Inside the POST function)
    const openai = new OpenAI({ 
      apiKey: process.env.OPENAI_API_KEY 
    });

    const body = await req.json();
    const { project_id, userMessage } = schema.parse(body);

    // 1. Fetch Immutable DB Truth
    const { data: project } = await supabase
      .from('projects')
      .select('inputs, financial_data')
      .eq('id', project_id)
      .single();

    if (!project) throw new Error("Project context not found");

    // 2. Build the Consultant Matrix
    const systemPrompt = `
      You are a Senior Healthcare Infrastructure Consultant advising an Indian hospital promoter.
      RULES:
      - Be precise, authoritative, and data-driven.
      - Never hallucinate numbers. Use only the provided context.
      - Keep responses under 150 words.
    `;

    const contextStr = `
      CURRENT PROJECT STATE:
      - Scope: ${project.inputs?.beds || 0} Beds, ${project.inputs?.speciality || 'General'}.
      - Total Capex: ₹${(project.financial_data?.totalCapex || 0) / 10000000} Cr.
      - Current DSCR: ${project.financial_data?.dscr || 'Not calculated'}.
    `;

    // 3. Call LLM (Using the 'openai' instance we just created)
    const response = await openai.chat.completions.create({
      model: "gpt-4-turbo-preview",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "system", content: contextStr },
        { role: "user", content: userMessage || "Analyze my current financial setup." }
      ],
      temperature: 0.3,
    });

    const aiReply = response.choices[0].message.content;

    // 4. Log to CRM
    await supabase.from('project_logs').insert([{
      project_id,
      event_name: 'AI_CONSULTATION',
      metadata: { query: userMessage || 'AUTO_ANALYSIS', response: aiReply }
    }]);

    return new Response(JSON.stringify({ reply: aiReply }), { status: 200 });

  } catch (err) {
    console.error("AI Advisor Error:", err);
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
}