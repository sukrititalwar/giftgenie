import { supabase } from "@/integrations/supabase/client";
import type { GiftResult, UserProfile } from "./resonance";

export async function generateAIGifts(profile: UserProfile): Promise<{ recommendations: GiftResult[], moodboard_keywords?: string[] }> {
  const { data, error } = await supabase.functions.invoke("generate-gifts", {
    body: {
      occasion: profile.occasion,
      relationship: profile.relationship,
      budget: profile.budget,
      textInput: profile.textInput,
      answers: profile.answers,
      constraints: profile.constraints,
    },
  });

  if (error) throw new Error(error.message || "Failed to generate gifts");
  if (data?.error) throw new Error(data.error);

  return { recommendations: data.recommendations, moodboard_keywords: data.moodboard_keywords };
}

export async function evaluateAnswer(question: string, answer: string): Promise<string | null> {
  const { data, error } = await supabase.functions.invoke("evaluate-answer", {
    body: { question, answer },
  });
  if (error || !data) return null;
  return data.followup;
}

export async function analyzeImage(imageBase64: string): Promise<string> {
  const { data, error } = await supabase.functions.invoke("analyze-image", {
    body: { imageBase64 },
  });
  if (error) throw new Error(error.message || "Failed to analyze image");
  if (data?.error) throw new Error(data.error);
  return data.profileStr;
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

export async function createCollabSession(name: string): Promise<string> {
  const { data, error } = await supabase
    .from("gift_sessions")
    .insert([{
      text_input: name,
      answers: [],
    }])
    .select("id")
    .single();

  if (error) throw error;
  return data.id;
}

export async function appendSessionAnswers(id: string, newAnswers: string[]): Promise<void> {
  const session = await loadSession(id);
  if (!session) throw new Error("Session not found");
  
  const currentAnswers = session.profile.answers || [];
  const updatedAnswers = [...currentAnswers, ...newAnswers];

  const { error } = await supabase
    .from("gift_sessions")
    .update({ answers: updatedAnswers })
    .eq("id", id);
    
  if (error) throw error;
}
