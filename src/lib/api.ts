import { supabase } from "@/integrations/supabase/client";
import type { GiftResult, UserProfile } from "./resonance";

export async function generateAIGifts(profile: UserProfile): Promise<GiftResult[]> {
  const { data, error } = await supabase.functions.invoke("generate-gifts", {
    body: {
      occasion: profile.occasion,
      relationship: profile.relationship,
      budget: profile.budget,
      textInput: profile.textInput,
      answers: profile.answers,
    },
  });

  if (error) throw new Error(error.message || "Failed to generate gifts");
  if (data?.error) throw new Error(data.error);

  return data.recommendations;
}

export async function saveSession(profile: UserProfile, results: GiftResult[]): Promise<string> {
  const { data, error } = await supabase
    .from("gift_sessions")
    .insert([{
      occasion: profile.occasion || null,
      relationship: profile.relationship || null,
      budget: profile.budget || null,
      text_input: profile.textInput || null,
      answers: profile.answers || null,
      results: JSON.parse(JSON.stringify(results)) as unknown as import("@/integrations/supabase/types").Json,
    }])
    .select("id")
    .single();

  if (error) throw error;
  return data.id;
}

export async function loadSession(id: string): Promise<{ profile: UserProfile; results: GiftResult[] } | null> {
  const { data, error } = await supabase
    .from("gift_sessions")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !data) return null;

  return {
    profile: {
      occasion: data.occasion || undefined,
      relationship: data.relationship || undefined,
      budget: data.budget || undefined,
      textInput: data.text_input || undefined,
      answers: data.answers || undefined,
    },
    results: (data.results as unknown as GiftResult[]) || [],
  };
}
