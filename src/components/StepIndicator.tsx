import { motion } from "framer-motion";

interface StepIndicatorProps {
  currentStep: number;
  totalSteps: number;
  labels?: string[];
}

const StepIndicator = ({ currentStep, totalSteps, labels }: StepIndicatorProps) => {
  return (
    <div className="flex items-center justify-center gap-2 py-6">
      {Array.from({ length: totalSteps }).map((_, i) => (
        <div key={i} className="flex items-center gap-2">
          <motion.div
            className={`h-2.5 rounded-full transition-colors duration-300 ${
              i <= currentStep ? "bg-primary" : "bg-muted"
            }`}
            initial={{ width: 12 }}
            animate={{ width: i === currentStep ? 40 : 12 }}
            transition={{ duration: 0.3 }}
          />
        </div>
      ))}
    </div>
  );
};

export default StepIndicator;
