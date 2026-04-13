import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { question, answer } = await req.json();

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const systemPrompt = `You are a psychological profiling assistant. Your goal is to gather detailed emotional and behavioral data.
Given a question and a user's answer, evaluate if the answer is too brief or lacks specific details (e.g., "He likes fishing", "She is nice", "I don't know").
If it lacks detail, return a single naturally conversational follow-up question to dig deeper (e.g. "Interesting! Does he prefer the quiet solitude of fishing alone, or the camaraderie of a group?").
If the answer is adequately detailed (contains specific anecdotes, clear preferences, or is longer than ~15 words), return null.

Return exactly JSON format: { "followup": string | null }`;

    const userPrompt = `Question: ${question}\nAnswer: ${answer}\n\nEvaluate.`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-1.5-flash", // Use flash for fastest response
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        response_format: { type: "json_object" }
      }),
    });

    if (!response.ok) {
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    let parsed = { followup: null };
    try {
      if (content) parsed = JSON.parse(content);
    } catch (e) {
      // ignore
    }

    return new Response(JSON.stringify(parsed), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("evaluate-answer error:", e);
    // On error, just return null so we don't break the flow
    return new Response(JSON.stringify({ followup: null }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
