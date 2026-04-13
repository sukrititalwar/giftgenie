import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { AlertTriangle, MessageCircle, Share2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import StepIndicator from "@/components/StepIndicator";
import ResonanceRing from "@/components/ResonanceRing";
import { saveSession } from "@/lib/api";
import type { GiftResult, UserProfile } from "@/lib/resonance";

const Results = () => {
  const navigate = useNavigate();
  const [results, setResults] = useState<GiftResult[]>([]);
  const [moodboard, setMoodboard] = useState<string[]>([]);
  const [expandedIdx, setExpandedIdx] = useState<number | null>(null);

  useEffect(() => {
    const stored = sessionStorage.getItem("gg_results");
    if (stored) {
      setResults(JSON.parse(stored));
    }
    const storedMb = sessionStorage.getItem("gg_moodboard");
    if (storedMb) {
      setMoodboard(JSON.parse(storedMb));
    }
  }, []);

  const reactionMessages = [
    "Their eyes will light up. This is the gift they didn't know they needed — but once they have it, they'll wonder how they ever lived without it.",
    "Expect a long pause, followed by a hug. This gift speaks directly to who they are at their core.",
    "They might not react immediately — but they'll think about this gift for weeks. It's the kind of thoughtfulness that stays.",
  ];

  const handleShare = async () => {
    try {
      const profile: UserProfile = {
        occasion: sessionStorage.getItem("gg_occasion") || undefined,
        textInput: sessionStorage.getItem("gg_textInput") || undefined,
        answers: JSON.parse(sessionStorage.getItem("gg_answers") || "[]"),
        budget: Number(sessionStorage.getItem("gg_budget") || "75"),
        relationship: sessionStorage.getItem("gg_relationship") || undefined,
      };
      const sessionId = await saveSession(profile, results);
      sessionStorage.setItem("gg_sessionId", sessionId);
      navigate("/share");
    } catch (err) {
      console.error("Failed to save session:", err);
      navigate("/share");
    }
  };

  return (
    <div className="gradient-bg min-h-screen px-4 py-8">
      <div className="container mx-auto max-w-3xl">
        <StepIndicator currentStep={4} totalSteps={5} />
        <motion.div className="text-center mb-10" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-display text-3xl font-bold text-foreground mb-2">Your Resonance Results</h1>
          <p className="text-muted-foreground">Here's what will truly connect. Ranked by resonance.</p>
        </motion.div>

        {moodboard.length > 0 && (
          <motion.div 
            className="mb-10"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
          >
            <h2 className="text-lg font-display font-medium text-foreground mb-4 px-2">Their Visual Persona</h2>
            <div className="grid grid-cols-3 gap-2 sm:gap-4 overflow-hidden rounded-3xl h-48 sm:h-64">
              {moodboard.slice(0, 3).map((keyword, i) => (
                <div key={i} className="relative w-full h-full group">
                  <img 
                    src={`https://image.pollinations.ai/prompt/aesthetic%20${encodeURIComponent(keyword)}%20minimalist%20product%20photography%20high%20quality?width=400&height=600&nologo=true`}
                    alt={keyword}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors" />
                  <div className="absolute bottom-3 left-3">
                    <span className="px-2 py-1 bg-black/50 backdrop-blur-md rounded-md text-white text-xs font-medium tracking-wide uppercase">
                      {keyword}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        <div className="space-y-6">
          {results.map((r, i) => (
            <motion.div
              key={r.category}
              className="glass rounded-3xl overflow-hidden"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.2 }}
            >
              <div className="p-6 sm:p-8">
                <div className="flex items-start gap-6">
                  <ResonanceRing score={r.score} size={90} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-2xl">{r.icon}</span>
                      <h2 className="font-display text-xl font-bold text-foreground">{r.category}</h2>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed mb-3">{r.explanation}</p>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        Confidence: <span className="font-medium text-foreground">{r.confidence}%</span>
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 p-4 rounded-2xl bg-mint/20 text-sm">
                  <p className="font-medium text-foreground mb-1">💡 Personalisation hook</p>
                  <p className="text-muted-foreground">{r.personalisation}</p>
                </div>

                {r.warning && (
                  <div className="mt-3 p-4 rounded-2xl bg-baby-pink/20 text-sm flex gap-3">
                    <AlertTriangle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-foreground mb-1">Harsh Truth</p>
                      <p className="text-muted-foreground">{r.warning}</p>
                    </div>
                  </div>
                )}

                <button
                  onClick={() => setExpandedIdx(expandedIdx === i ? null : i)}
                  className="mt-4 flex items-center gap-2 text-sm font-medium text-primary hover:text-primary/80 transition-colors"
                >
                  <MessageCircle className="h-4 w-4" />
                  {expandedIdx === i ? "Hide" : "Predict"} their reaction
                </button>

                <AnimatePresence>
                  {expandedIdx === i && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="mt-3 p-4 rounded-2xl bg-lavender/15 text-sm space-y-3">
                        <p className="text-foreground leading-relaxed italic">{reactionMessages[i]}</p>
                        <div className="p-3 rounded-xl bg-card/60 border border-border/30">
                          <p className="text-xs text-muted-foreground mb-1">✉️ Suggested message to include:</p>
                          <p className="text-sm text-foreground italic">
                            "I thought about what makes you, you. This felt right."
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div
          className="flex flex-col sm:flex-row gap-3 mt-8 justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
        >
          <Button
            onClick={handleShare}
            className="rounded-2xl bg-primary text-primary-foreground hover:bg-primary/90 px-8 gap-2"
          >
            <Share2 className="h-4 w-4" /> Save & Share
          </Button>
          <Button
            variant="outline"
            onClick={() => navigate("/")}
            className="rounded-2xl gap-2"
          >
            Start Over <ArrowRight className="h-4 w-4" />
          </Button>
        </motion.div>
      </div>
    </div>
  );
};

export default Results;
