import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Users, Copy, Check, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createCollabSession } from "@/lib/api";

const ContributeHub = () => {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [joinLink, setJoinLink] = useState("");
  const [copied, setCopied] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState("");

  const handleCreate = async () => {
    if (!name.trim()) return;
    setIsLoading(true);
    try {
      const id = await createCollabSession(name);
      setSessionId(id);
      setJoinLink(`${window.location.origin}/contribute?session=${id}`);
    } catch (e) {
      console.error(e);
      alert("Failed to create session.");
    }
    setIsLoading(false);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(joinLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="gradient-bg min-h-screen px-4 py-8 flex flex-col items-center justify-center">
      <div className="container mx-auto max-w-lg text-center">
        {!joinLink ? (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-3xl p-8">
            <Users className="mx-auto h-12 w-12 text-primary mb-4" />
            <h1 className="font-display text-3xl font-bold text-foreground mb-2">Crowd-source a Profile</h1>
            <p className="text-muted-foreground mb-6">Invite friends to answer questions and build a richer cognitive profile together.</p>
            
            <div className="text-left mb-6">
              <label className="text-sm font-medium text-foreground mb-2 block">Who is this gift for?</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Alex, Mom, David"
                className="w-full bg-background border border-border outline-none text-sm text-foreground px-4 py-3 rounded-xl"
              />
            </div>
            
            <Button
              onClick={handleCreate}
              disabled={isLoading}
              className="w-full rounded-2xl bg-primary text-primary-foreground hover:bg-primary/90 py-6 text-lg"
            >
              {isLoading ? "Creating..." : "Create Collaboration Link"}
            </Button>
          </motion.div>
        ) : (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="glass rounded-3xl p-8">
            <h2 className="font-display text-2xl font-bold text-foreground mb-4">Link Created!</h2>
            <p className="text-muted-foreground mb-6">Share this link with friends. They can anonymously add answers to {name}'s profile.</p>
            
            <div className="flex flex-col gap-3">
              <Button onClick={handleCopy} className="rounded-2xl gap-2 py-6">
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {joinLink}
              </Button>

              <div className="mt-6 border-t border-border pt-6">
                <p className="text-sm text-foreground mb-4">When everyone has answered, proceed below.</p>
                <Button variant="outline" onClick={() => {
                  sessionStorage.setItem("gg_textInput", name);
                  sessionStorage.setItem("gg_sessionId", sessionId);
                  navigate(`/questionnaire?session=${sessionId}`);
                }} className="w-full rounded-2xl gap-2 py-6">
                  Finalize & Generate Gifts <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default ContributeHub;
