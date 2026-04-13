import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Camera, Mic, PenLine, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import StepIndicator from "@/components/StepIndicator";
import { analyzeImage } from "@/lib/api";

const InputHub = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<"voice" | "text" | "photo">("text");
  const [textInput, setTextInput] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [confidence, setConfidence] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const tabs = [
    { id: "voice" as const, icon: Mic, label: "Voice" },
    { id: "text" as const, icon: PenLine, label: "Text" },
    { id: "photo" as const, icon: Camera, label: "Photo" },
  ];

  const handleTextChange = (val: string) => {
    setTextInput(val);
    setConfidence(Math.min(95, Math.floor((val.length / 200) * 100)));
  };

  const handleRecordToggle = () => {
    setIsRecording(!isRecording);
    if (!isRecording) {
      setConfidence(0);
      const interval = setInterval(() => {
        setConfidence((p) => {
          if (p >= 80) { clearInterval(interval); return 80; }
          return p + 5;
        });
      }, 300);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsAnalyzing(true);
    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64String = reader.result as string;
        try {
          const profileStr = await analyzeImage(base64String);
          const updatedText = textInput 
            ? `${textInput}\n\n[Image Analysis]: ${profileStr}` 
            : profileStr;
          
          handleTextChange(updatedText);
          setActiveTab("text");
        } catch (apiErr) {
          console.error(apiErr);
          alert("Failed to analyze the image.");
        } finally {
          setIsAnalyzing(false);
        }
      };
      reader.readAsDataURL(file);
    } catch (err) {
      console.error(err);
      setIsAnalyzing(false);
    }
  };

  const handleNext = () => {
    sessionStorage.setItem("gg_textInput", textInput);
    navigate("/questionnaire");
  };

  return (
    <div className="gradient-bg min-h-screen px-4 py-8">
      <div className="container mx-auto max-w-2xl">
        <button onClick={() => navigate("/occasion")} className="flex items-center gap-1 text-muted-foreground hover:text-foreground mb-6 text-sm">
          <ArrowLeft className="h-4 w-4" /> Back
        </button>
        <StepIndicator currentStep={1} totalSteps={5} />
        <motion.div className="text-center mb-8" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-display text-3xl font-bold text-foreground mb-2">Tell us about them</h1>
          <p className="text-muted-foreground">The more you share, the deeper we understand.</p>
        </motion.div>

        {/* Tabs */}
        <div className="flex justify-center gap-2 mb-8">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-medium transition-all ${
                activeTab === t.id ? "bg-primary text-primary-foreground" : "glass text-muted-foreground hover:text-foreground"
              }`}
            >
              <t.icon className="h-4 w-4" /> {t.label}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {activeTab === "text" && (
            <motion.div key="text" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <div className="glass rounded-3xl p-6">
                <textarea
                  value={textInput}
                  onChange={(e) => handleTextChange(e.target.value)}
                  placeholder="Describe the person — their quirks, what they love, what makes them laugh, what they'd never buy for themselves..."
                  className="w-full h-40 bg-transparent resize-none outline-none text-foreground placeholder:text-muted-foreground/60 text-sm leading-relaxed"
                />
              </div>
            </motion.div>
          )}
          {activeTab === "voice" && (
            <motion.div key="voice" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="text-center">
              <div className="glass rounded-3xl p-12 flex flex-col items-center">
                <motion.button
                  onClick={handleRecordToggle}
                  className={`h-24 w-24 rounded-full flex items-center justify-center transition-colors ${
                    isRecording ? "bg-destructive text-destructive-foreground" : "bg-primary/20 text-primary"
                  }`}
                  animate={isRecording ? { scale: [1, 1.1, 1] } : {}}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                >
                  <Mic className="h-10 w-10" />
                </motion.button>
                <p className="text-sm text-muted-foreground mt-4">
                  {isRecording ? "We're listening…" : "Tap to describe them in your own words"}
                </p>
                {isRecording && (
                  <div className="flex items-center gap-1 mt-4">
                    {[...Array(20)].map((_, i) => (
                      <motion.div
                        key={i}
                        className="w-1 rounded-full bg-primary"
                        animate={{ height: [4, Math.random() * 24 + 4, 4] }}
                        transition={{ repeat: Infinity, duration: 0.5 + Math.random() * 0.5, delay: i * 0.05 }}
                      />
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}
          {activeTab === "photo" && (
            <motion.div key="photo" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <div className="glass rounded-3xl p-12 text-center">
                {isAnalyzing ? (
                  <div className="flex flex-col items-center justify-center">
                    <Loader2 className="h-12 w-12 text-primary animate-spin mb-4" />
                    <p className="text-sm font-medium text-foreground">Mapping visual aesthetics...</p>
                    <p className="text-xs text-muted-foreground mt-2">Our VLM is analyzing the space to draw psychological insights.</p>
                  </div>
                ) : (
                  <>
                    <div className="h-32 w-32 mx-auto rounded-3xl border-2 border-dashed border-primary/30 flex items-center justify-center mb-4 cursor-pointer hover:bg-primary/5 transition-colors" onClick={() => fileInputRef.current?.click()}>
                      <Camera className="h-10 w-10 text-muted-foreground" />
                    </div>
                    <p className="text-sm text-muted-foreground">Upload a photo of their desk, room, mood board, or style</p>
                    <input 
                      type="file" 
                      accept="image/*" 
                      className="hidden" 
                      ref={fileInputRef} 
                      onChange={handleFileChange} 
                    />
                    <Button 
                      variant="outline" 
                      className="mt-4 rounded-2xl"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      Choose Photo
                    </Button>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Confidence */}
        {confidence > 0 && (
          <motion.div className="mt-6 glass rounded-2xl p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-muted-foreground">Confidence Level</span>
              <span className="font-medium text-foreground">{confidence < 30 ? "Building…" : confidence < 60 ? "Getting there…" : "This feels right…"}</span>
            </div>
            <div className="h-2 rounded-full bg-muted overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-lavender to-mint"
                initial={{ width: 0 }}
                animate={{ width: `${confidence}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </motion.div>
        )}

        <div className="flex justify-end mt-8">
          <Button
            onClick={handleNext}
            className="rounded-2xl bg-primary text-primary-foreground hover:bg-primary/90 px-8 gap-2"
          >
            Continue <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default InputHub;
