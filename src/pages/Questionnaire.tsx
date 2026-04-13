import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSearchParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Send } from "lucide-react";
import { evaluateAnswer, loadSession } from "@/lib/api";
import { Button } from "@/components/ui/button";
import StepIndicator from "@/components/StepIndicator";

const questions = [
  "What did they love doing as a child?",
  "What kind of storytelling or creative expression do they enjoy the most?",
  "How do they usually express themselves — talking, writing, or social media?",
  "What's something people always compliment them on?",
  "Who do they admire or look up to?",
  "What would they do with a free weekend — no obligations?",
  "What's something they often complain about or struggle with?",
  "What is a recent obsession or topic they can't stop talking about?"
];
interface Message {
  role: "assistant" | "user";
  text: string;
}

const Questionnaire = () => {
  const navigate = useNavigate();
  const [currentQ, setCurrentQ] = useState(0);
  const [input, setInput] = useState("");
  const [answers, setAnswers] = useState<string[]>([]);
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", text: "Let's get to know them better. I'll ask a few questions — answer as honestly as you can. ✨" },
    { role: "assistant", text: questions[0] },
  ]);
  const [budget, setBudget] = useState(5000);
  const [relationship, setRelationship] = useState("");
  const [constraints, setConstraints] = useState("");
  const [showExtras, setShowExtras] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const sessionId = searchParams.get("session");
    if (sessionId) {
      loadSession(sessionId).then(res => {
        if (res?.profile?.answers && res.profile.answers.length > 0) {
          // pre-load the answers from friends
          setAnswers(res.profile.answers);
        }
      });
    }
  }, [searchParams]);

  const handleSend = async () => {
    if (!input.trim() || isEvaluating) return;
    const currentInput = input.trim();
    const currentQuestion = messages[messages.length - 1].text;
    
    setInput("");
    setMessages((prev) => [...prev, { role: "user", text: currentInput }]);
    
    setIsEvaluating(true);
    const followup = await evaluateAnswer(currentQuestion, currentInput);
    setIsEvaluating(false);

    if (followup) {
      // AI wants to dig deeper
      setAnswers((prev) => [...prev, currentInput]);
      setMessages((prev) => [...prev, { role: "assistant", text: followup }]);
      return;
    }

    const newAnswers = [...answers, currentInput];
    setAnswers(newAnswers);

    const nextQ = currentQ + 1;
    if (nextQ < questions.length) {
      setCurrentQ(nextQ);
      setTimeout(() => {
        setMessages((prev) => [...prev, { role: "assistant", text: questions[nextQ] }]);
      }, 400);
    } else {
      setTimeout(() => {
        setMessages((prev) => [...prev, { role: "assistant", text: "Beautiful. Just a few final details and we can build their profile." }]);
        setShowExtras(true);
      }, 400);
    }
  };

  const handleFinish = () => {
    sessionStorage.setItem("gg_answers", JSON.stringify(answers));
    sessionStorage.setItem("gg_budget", budget.toString());
    sessionStorage.setItem("gg_relationship", relationship);
    sessionStorage.setItem("gg_constraints", constraints);
    navigate("/processing");
  };

  const relationships = ["Partner", "Parent", "Friend", "Sibling", "Colleague", "Child"];

  return (
    <div className="gradient-bg min-h-screen px-4 py-8 flex flex-col">
      <div className="container mx-auto max-w-2xl flex-1 flex flex-col">
        <button onClick={() => navigate("/input")} className="flex items-center gap-1 text-muted-foreground hover:text-foreground mb-6 text-sm">
          <ArrowLeft className="h-4 w-4" /> Back
        </button>
        <StepIndicator currentStep={2} totalSteps={5} />

        {/* Chat */}
        <div className="flex-1 overflow-y-auto space-y-3 mb-4 max-h-[50vh]">
          <AnimatePresence>
            {messages.map((m, i) => (
              <motion.div
                key={i}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div
                  className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm ${m.role === "user"
                      ? "bg-primary text-primary-foreground rounded-br-md"
                      : "glass rounded-bl-md text-foreground"
                    }`}
                >
                  {m.text}
                </div>
              </motion.div>
            ))}
            {isEvaluating && (
              <motion.div
                className="flex justify-start"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <div className="max-w-[80%] px-4 py-3 rounded-2xl text-sm glass rounded-bl-md text-foreground flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-foreground/50 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-1.5 h-1.5 bg-foreground/50 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-1.5 h-1.5 bg-foreground/50 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Extras */}
        {showExtras && (
          <motion.div className="space-y-6 mb-4" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="glass rounded-3xl p-6">
              <label className="text-sm font-medium text-foreground mb-3 block">Your relationship</label>
              <div className="flex flex-wrap gap-2">
                {relationships.map((r) => (
                  <button
                    key={r}
                    onClick={() => setRelationship(r)}
                    className={`px-4 py-2 rounded-2xl text-sm transition-colors ${relationship === r ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"
                      }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
            <div className="glass rounded-3xl p-6">
              <label className="text-sm font-medium text-foreground mb-1 block">Budget</label>
              <p className="text-muted-foreground text-xs mb-3">Slide to set your range</p>
              <input
                type="range"
                min={500}
                max={50000}
                step={500}
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                className="w-full accent-primary"
              />
              <div className="flex justify-between text-sm text-muted-foreground mt-1 mb-4">
                <span>₹500</span>
                <span className="font-medium text-foreground">₹{budget}</span>
                <span>₹50,000</span>
              </div>
            </div>
            <div className="glass rounded-3xl p-6">
              <label className="text-sm font-medium text-foreground mb-3 block">What should we avoid? (The Anti-Gift Guide)</label>
              <p className="text-muted-foreground text-xs mb-3">Any allergies, dislikes, or things they absolutely hate?</p>
              <input
                value={constraints}
                onChange={(e) => setConstraints(e.target.value)}
                placeholder="e.g. No clutter, hates reading, allergic to nuts"
                className="w-full bg-background border border-border outline-none text-sm text-foreground px-4 py-2 rounded-xl"
              />
            </div>
            <Button onClick={handleFinish} className="w-full rounded-2xl bg-primary text-primary-foreground hover:bg-primary/90 py-6 text-lg">
              Build Cognitive Profile ✨
            </Button>
          </motion.div>
        )}

        {/* Input */}
        {!showExtras && (
          <div className="glass rounded-2xl p-3 flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder="Type your answer…"
              className="flex-1 bg-transparent outline-none text-sm text-foreground placeholder:text-muted-foreground/60"
            />
            <Button size="sm" onClick={handleSend} className="rounded-xl bg-primary text-primary-foreground hover:bg-primary/90">
              <Send className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Questionnaire;
