import React from "react";
import { motion } from "framer-motion";
import { Check } from "lucide-react";

export default function StepIndicator({ currentStep, totalSteps, steps }) {
  return (
    <div className="mb-8">
      <div className="flex items-center justify-between">
        {steps.map((step, index) => {
          const isCompleted = index < currentStep;
          const isCurrent = index === currentStep;
          
          return (
            <React.Fragment key={index}>
              <div className="flex flex-col items-center flex-1">
                <motion.div
                  initial={false}
                  animate={{
                    scale: isCurrent ? 1.1 : 1,
                  }}
                  className={`w-12 h-12 rounded-full flex items-center justify-center font-bold transition-all ${
                    isCompleted
                      ? "bg-emerald-500 text-white"
                      : isCurrent
                      ? "bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg"
                      : "bg-gray-200 text-gray-400"
                  }`}
                >
                  {isCompleted ? <Check className="w-6 h-6" /> : index + 1}
                </motion.div>
                <p className={`text-xs mt-2 text-center ${
                  isCurrent ? "text-emerald-600 font-semibold" : "text-gray-500"
                }`}>
                  {step}
                </p>
              </div>
              {index < steps.length - 1 && (
                <div className="flex-1 h-1 mx-2 -mt-8">
                  <div className={`h-full rounded transition-all ${
                    isCompleted ? "bg-emerald-500" : "bg-gray-200"
                  }`} />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}