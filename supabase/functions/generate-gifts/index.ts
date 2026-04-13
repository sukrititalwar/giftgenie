import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { occasion, relationship, budget, textInput, answers, constraints } = await req.json();

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const systemPrompt = `You are a cognitive gifting intelligence. You analyze people's personality traits, emotional patterns, and values to recommend gift CATEGORIES (not specific products).

Given information about a person, return exactly 5 gift category recommendations as a JSON array. Each item must have:
- category: a gift category name (e.g. "Experience Gift", "Sentimental Keepsake", "Luxury Indulgence", "Practical Innovation", "Creative Expression", "Wellness Retreat", "Knowledge & Growth", "Adventure Gift")
- score: resonance score 0-100 (how deeply this will connect)
- icon: a single emoji for the category
- explanation: 2-3 sentences explaining WHY this category resonates with this person's personality. explicitly break down their given answers and connect them to this choice to provide "explainable AI" justification.
- confidence: confidence level 0-100
- personalisation: a specific suggestion for how to make the gift personal
- warning: (optional, only for the top result) a "harsh truth" warning about what to avoid

Also, based on their entire profile, generate an array of 'moodboard_keywords': 3 or 4 visually highly descriptive nouns/adjectives representing their aesthetic (e.g. ["minimalist", "scandinavian", "coffee", "mountains"]).

Be emotionally intelligent. Be specific. Reference details from the input to provide maximum explainability. Never suggest specific products.`;

    const userPrompt = `Here's what I know about the person:

Occasion: ${occasion || "not specified"}
Relationship: ${relationship || "not specified"}  
Budget: ₹${budget || "not specified"}

Description: ${textInput || "No description provided"}
Constraints / Things to avoid: ${constraints || "None specified"}

Answers to questions:
${(answers || []).map((a: string, i: number) => `${i + 1}. ${a}`).join("\n") || "No answers provided"}

Analyze this person and return 5 resonant gift categories and moodboard_keywords as JSON.`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "gift_recommendations",
              description: "Return 5 gift category recommendations with resonance scores and detailed explanations",
              parameters: {
                type: "object",
                properties: {
                  recommendations: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        category: { type: "string" },
                        score: { type: "number" },
                        icon: { type: "string" },
                        explanation: { type: "string" },
                        confidence: { type: "number" },
                        personalisation: { type: "string" },
                        warning: { type: "string" },
                      },
                      required: ["category", "score", "icon", "explanation", "confidence", "personalisation"],
                      additionalProperties: false,
                    },
                  },
                  moodboard_keywords: {
                    type: "array",
                    items: { type: "string" }
                  }
                },
                required: ["recommendations", "moodboard_keywords"],
                additionalProperties: false,
              },
            },
          },
        ],
        tool_choice: { type: "function", function: { name: "gift_recommendations" } },
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limited. Please try again in a moment." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Please add funds." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const data = await response.json();
    const toolCall = data.choices?.[0]?.message?.tool_calls?.[0];

    if (!toolCall) {
      throw new Error("No tool call in AI response");
    }

    const parsed = JSON.parse(toolCall.function.arguments);

    return new Response(JSON.stringify({ 
      recommendations: parsed.recommendations,
      moodboard_keywords: parsed.moodboard_keywords
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("generate-gifts error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
