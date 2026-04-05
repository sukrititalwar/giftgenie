import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Cake, Heart, HandHeart, Sparkles, PartyPopper, ArrowLeft } from "lucide-react";
import StepIndicator from "@/components/StepIndicator";

const occasions = [
  { id: "birthday", label: "Birthday", icon: Cake, color: "bg-baby-pink/30" },
  { id: "thankyou", label: "Thank You", icon: Heart, color: "bg-mint/30" },
  { id: "apology", label: "Apology", icon: HandHeart, color: "bg-lavender/30" },
  { id: "festival", label: "Festival", icon: PartyPopper, color: "bg-sky/30" },
  { id: "justbecause", label: "Just Because", icon: Sparkles, color: "bg-peach/30" },
];

const OccasionSelect = () => {
  const navigate = useNavigate();

  const handleSelect = (id: string) => {
    sessionStorage.setItem("gg_occasion", id);
    navigate("/input");
  };

  return (
    <div className="gradient-bg min-h-screen px-4 py-8">
      <div className="container mx-auto max-w-2xl">
        <button onClick={() => navigate("/")} className="flex items-center gap-1 text-muted-foreground hover:text-foreground mb-6 text-sm">
          <ArrowLeft className="h-4 w-4" /> Back
        </button>
        <StepIndicator currentStep={0} totalSteps={5} />
        <motion.div
          className="text-center mb-10"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="font-display text-3xl font-bold text-foreground mb-2">What's the occasion?</h1>
          <p className="text-muted-foreground">Every occasion carries a different emotional weight.</p>
        </motion.div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {occasions.map((o, i) => (
            <motion.button
              key={o.id}
              onClick={() => handleSelect(o.id)}
              className={`glass rounded-3xl p-6 flex flex-col items-center gap-3 hover:glow transition-shadow cursor-pointer`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
            >
              <div className={`h-14 w-14 rounded-2xl ${o.color} flex items-center justify-center`}>
                <o.icon className="h-7 w-7 text-foreground/70" />
              </div>
              <span className="font-medium text-sm text-foreground">{o.label}</span>
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default OccasionSelect;
