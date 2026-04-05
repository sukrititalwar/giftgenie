import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Copy, Check, Gift, ArrowLeft, Share2, Bookmark } from "lucide-react";
import { Button } from "@/components/ui/button";
import ResonanceRing from "@/components/ResonanceRing";
import { loadSession } from "@/lib/api";
import type { GiftResult } from "@/lib/resonance";

const SharePage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);
  const [topResult, setTopResult] = useState<{ category: string; score: number; icon: string } | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);

  useEffect(() => {
    const sharedId = searchParams.get("session");
    const storedId = sessionStorage.getItem("gg_sessionId");
    const id = sharedId || storedId;

    if (sharedId && id) {
      // Load from database
      loadSession(id).then((session) => {
        if (session?.results?.[0]) {
          setTopResult({ category: session.results[0].category, score: session.results[0].score, icon: session.results[0].icon });
          setSessionId(id);
        }
      });
    } else {
      // Load from sessionStorage
      const stored = sessionStorage.getItem("gg_results");
      if (stored) {
        const results: GiftResult[] = JSON.parse(stored);
        if (results[0]) {
          setTopResult({ category: results[0].category, score: results[0].score, icon: results[0].icon });
        }
      }
      if (storedId) setSessionId(storedId);
    }
  }, [searchParams]);

  const handleCopy = () => {
    const url = sessionId
      ? `${window.location.origin}/share?session=${sessionId}`
      : window.location.href;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="gradient-bg min-h-screen px-4 py-8">
      <div className="container mx-auto max-w-lg">
        <button onClick={() => navigate("/results")} className="flex items-center gap-1 text-muted-foreground hover:text-foreground mb-6 text-sm">
          <ArrowLeft className="h-4 w-4" /> Back to results
        </button>

        <motion.div className="text-center mb-8" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-display text-3xl font-bold text-foreground mb-2">Your Gift Confidence Card</h1>
          <p className="text-muted-foreground">Save it, share it, feel confident.</p>
        </motion.div>

        <motion.div
          className="glass rounded-3xl p-8 text-center glow"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
        >
          <div className="flex items-center justify-center gap-2 mb-6">
            <Gift className="h-5 w-5 text-primary" />
            <span className="font-display text-lg font-bold text-foreground">Gift Genie</span>
          </div>
          {topResult && (
            <>
              <div className="flex justify-center mb-4">
                <ResonanceRing score={topResult.score} size={120} />
              </div>
              <p className="text-3xl mb-2">{topResult.icon}</p>
              <h2 className="font-display text-2xl font-bold text-foreground mb-1">{topResult.category}</h2>
              <p className="text-sm text-muted-foreground mb-6">Resonance Score: {topResult.score}/100</p>
            </>
          )}
          <div className="p-4 rounded-2xl bg-primary/5 border border-primary/10">
            <p className="text-sm text-foreground italic">
              "I finally know this is the right gift."
            </p>
          </div>
        </motion.div>

        <div className="flex flex-col gap-3 mt-8">
          <Button
            onClick={handleCopy}
            className="rounded-2xl bg-primary text-primary-foreground hover:bg-primary/90 gap-2"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied ? "Copied!" : "Copy Share Link"}
          </Button>
          <Button
            variant="outline"
            onClick={() => setSaved(true)}
            className="rounded-2xl gap-2"
          >
            <Bookmark className="h-4 w-4" />
            {saved ? "Session Saved ✓" : "Save Session"}
          </Button>
          <Button
            variant="outline"
            onClick={() => navigate("/")}
            className="rounded-2xl gap-2"
          >
            <Share2 className="h-4 w-4" /> Start a New Gift Search
          </Button>
        </div>
      </div>
    </div>
  );
};

export default SharePage;
