import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import StepIndicator from "@/components/StepIndicator";

const questions = [
  "What did they love doing as a child?",
  "What's something people always compliment them on?",
  "Who do they admire or look up to?",
  "What's a problem they always complain about?",
  "What would they do with a free weekend — no obligations?",
  "What's a guilty pleasure they won't admit to?",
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
  const [budget, setBudget] = useState(75);
  const [relationship, setRelationship] = useState("");
  const [showExtras, setShowExtras] = useState(false);

  const handleSend = () => {
    if (!input.trim()) return;
    const newAnswers = [...answers, input];
    setAnswers(newAnswers);
    setMessages((prev) => [...prev, { role: "user", text: input }]);
    setInput("");

    const nextQ = currentQ + 1;
    if (nextQ < questions.length) {
      setCurrentQ(nextQ);
      setTimeout(() => {
        setMessages((prev) => [...prev, { role: "assistant", text: questions[nextQ] }]);
      }, 600);
    } else {
      setTimeout(() => {
        setMessages((prev) => [...prev, { role: "assistant", text: "Beautiful. Just two more things and we can build their profile." }]);
        setShowExtras(true);
      }, 600);
    }
  };

  const handleFinish = () => {
    sessionStorage.setItem("gg_answers", JSON.stringify(answers));
    sessionStorage.setItem("gg_budget", budget.toString());
    sessionStorage.setItem("gg_relationship", relationship);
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
                  className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm ${
                    m.role === "user"
                      ? "bg-primary text-primary-foreground rounded-br-md"
                      : "glass rounded-bl-md text-foreground"
                  }`}
                >
                  {m.text}
                </div>
              </motion.div>
            ))}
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
                    className={`px-4 py-2 rounded-2xl text-sm transition-colors ${
                      relationship === r ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"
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
                min={10}
                max={500}
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                className="w-full accent-primary"
              />
              <div className="flex justify-between text-sm text-muted-foreground mt-1">
                <span>$10</span>
                <span className="font-medium text-foreground">${budget}</span>
                <span>$500</span>
              </div>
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
