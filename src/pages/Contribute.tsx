import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSearchParams } from "react-router-dom";
import { Send, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { appendSessionAnswers, loadSession } from "@/lib/api";

const groupQuestions = [
  "What's your favorite memory with them?",
  "What's a quirky habit they have?",
  "What do they never shut up about?",
];

const Contribute = () => {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get("session");
  const [personName, setPersonName] = useState("your friend");
  
  const [currentQ, setCurrentQ] = useState(0);
  const [input, setInput] = useState("");
  const [answers, setAnswers] = useState<string[]>([]);
  const [isDone, setIsDone] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (sessionId) {
      loadSession(sessionId).then(res => {
        if (res?.profile?.textInput) setPersonName(res.profile.textInput);
      });
    }
  }, [sessionId]);

  const handleSend = async () => {
    if (!input.trim() || !sessionId) return;
    
    const newAnswers = [...answers, input.trim()];
    setAnswers(newAnswers);
    setInput("");

    setIsLoading(true);
    await appendSessionAnswers(sessionId, [input.trim()]);
    setIsLoading(false);

    if (currentQ + 1 < groupQuestions.length) {
      setCurrentQ(currentQ + 1);
    } else {
      setIsDone(true);
    }
  };

  if (!sessionId) {
    return <div className="p-8 text-center">Invalid session link.</div>;
  }

  return (
    <div className="gradient-bg min-h-screen px-4 py-12 flex flex-col items-center justify-center">
      <div className="container mx-auto max-w-lg text-center">
        <h1 className="font-display text-3xl font-bold text-foreground mb-2">Help gift {personName}</h1>
        <p className="text-muted-foreground mb-8">Your friend is building a cognitive profile to find them the perfect gift.</p>
        
        {!isDone ? (
          <AnimatePresence mode="wait">
            <motion.div
              key={currentQ}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="glass rounded-3xl p-8"
            >
              <h2 className="text-xl font-medium text-foreground mb-6">{groupQuestions[currentQ]}</h2>
              <div className="flex gap-2">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSend()}
                  placeholder="Type your answer..."
                  className="flex-1 bg-background border border-border outline-none text-sm text-foreground px-4 py-3 rounded-xl"
                />
                <Button disabled={isLoading} onClick={handleSend} className="rounded-xl px-4">
                  <Send className="h-4 w-4" />
                </Button>
              </div>
              <div className="mt-4 flex justify-between text-xs text-muted-foreground">
                <span>Question {currentQ + 1} of {groupQuestions.length}</span>
              </div>
            </motion.div>
          </AnimatePresence>
        ) : (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="glass rounded-3xl p-8 text-center text-primary">
            <CheckCircle2 className="mx-auto h-16 w-16 mb-4" />
            <h2 className="font-display text-2xl font-bold mb-2">Answers added!</h2>
            <p className="text-muted-foreground">You can close this tab now. The profile just got smarter.</p>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default Contribute;
