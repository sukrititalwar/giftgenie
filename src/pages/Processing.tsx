import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import StepIndicator from "@/components/StepIndicator";
import { generateAIGifts } from "@/lib/api";
import { generateResonanceProfile, type UserProfile } from "@/lib/resonance";

const stages = [
  { label: "Aesthetic Identity", duration: 1200 },
  { label: "Memory Index", duration: 1500 },
  { label: "Emotional Profile", duration: 1800 },
  { label: "Value Mapping", duration: 1000 },
  { label: "Resonance Calculation", duration: 2000 },
];

const Processing = () => {
  const navigate = useNavigate();
  const [progress, setProgress] = useState<number[]>(stages.map(() => 0));
  const [currentStage, setCurrentStage] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const profile: UserProfile = {
      occasion: sessionStorage.getItem("gg_occasion") || "birthday",
      textInput: sessionStorage.getItem("gg_textInput") || "",
      answers: JSON.parse(sessionStorage.getItem("gg_answers") || "[]"),
      budget: Number(sessionStorage.getItem("gg_budget") || "75"),
      relationship: sessionStorage.getItem("gg_relationship") || "Friend",
      constraints: sessionStorage.getItem("gg_constraints") || "",
    };

    // Start AI call in parallel with animation
    const aiPromise = generateAIGifts(profile).catch((err) => {
      console.error("AI generation failed, using fallback:", err);
      return null; // Will use local fallback
    });

    // Run progress animation
    let stageIdx = 0;
    const runStage = () => {
      if (stageIdx >= stages.length) {
        // Animation done, wait for AI results
        aiPromise.then((aiResults) => {
          if (aiResults && aiResults.recommendations && aiResults.recommendations.length > 0) {
            sessionStorage.setItem("gg_results", JSON.stringify(aiResults.recommendations));
            if (aiResults.moodboard_keywords) {
              sessionStorage.setItem("gg_moodboard", JSON.stringify(aiResults.moodboard_keywords));
            }
          } else {
            // Fallback to local generation
            const fallback = generateResonanceProfile(profile);
            sessionStorage.setItem("gg_results", JSON.stringify(fallback));
          }
          navigate("/results");
        });
        return;
      }
      setCurrentStage(stageIdx);
      const dur = stages[stageIdx].duration;
      const steps = 20;
      const interval = dur / steps;
      let step = 0;
      const si = stageIdx;
      const timer = setInterval(() => {
        step++;
        setProgress((prev) => {
          const next = [...prev];
          next[si] = Math.min(100, Math.round((step / steps) * 100));
          return next;
        });
        if (step >= steps) {
          clearInterval(timer);
          stageIdx++;
          setTimeout(runStage, 300);
        }
      }, interval);
    };
    runStage();
  }, [navigate]);

  const microcopy = [
    "Reading between the lines…",
    "Mapping emotional landscapes…",
    "Finding what words can't say…",
    "Connecting the dots…",
    "Almost there…",
  ];

  return (
    <div className="gradient-bg min-h-screen px-4 py-8 flex flex-col items-center justify-center">
      <div className="container mx-auto max-w-lg text-center">
        <StepIndicator currentStep={3} totalSteps={5} />
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-display text-3xl font-bold text-foreground mb-2">Building Cognitive Profile…</h1>
          <motion.p
            key={currentStage}
            className="text-muted-foreground mb-10 italic"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {microcopy[currentStage]}
          </motion.p>
        </motion.div>

        <div className="space-y-4">
          {stages.map((stage, i) => (
            <motion.div
              key={stage.label}
              className="glass rounded-2xl p-4"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <div className="flex justify-between text-sm mb-2">
                <span className="text-foreground font-medium">{stage.label}</span>
                <span className="text-muted-foreground">{progress[i]}%</span>
              </div>
              <div className="h-2 rounded-full bg-muted overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-lavender via-baby-pink to-mint"
                  style={{ width: `${progress[i]}%` }}
                  transition={{ duration: 0.2 }}
                />
              </div>
            </motion.div>
          ))}
        </div>

        {error && (
          <motion.p className="text-destructive text-sm mt-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {error}
          </motion.p>
        )}
      </div>
    </div>
  );
};

export default Processing;
