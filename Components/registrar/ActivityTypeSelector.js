import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { TrendingDown, Leaf, Target } from "lucide-react";
import { motion } from "framer-motion";

export default function CarbonComparison({ carbonProfile, currentReduction }) {
  if (!carbonProfile) return null;

  const reductionPercentage = (currentReduction / carbonProfile.huella_mensual_kg) * 100;
  const remainingFootprint = Math.max(0, carbonProfile.huella_mensual_kg - currentReduction);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Card className="border-none shadow-lg overflow-hidden">
        <CardHeader className="bg-gradient-to-r from-purple-500 to-pink-600 text-white">
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5" />
            Tu Progreso de Reducción
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="space-y-6">
            {/* Main comparison */}
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-4 bg-red-50 rounded-xl">
                <p className="text-xs text-gray-600 mb-1">Huella Inicial</p>
                <p className="text-2xl font-bold text-red-600">
                  {carbonProfile.huella_mensual_kg}
                </p>
                <p className="text-xs text-gray-500">kg CO₂/mes</p>
              </div>
              <div className="text-center p-4 bg-emerald-50 rounded-xl">
                <p className="text-xs text-gray-600 mb-1">Huella Actual</p>
                <p className="text-2xl font-bold text-emerald-600">
                  {remainingFootprint.toFixed(0)}
                </p>
                <p className="text-xs text-gray-500">kg CO₂/mes</p>
              </div>
            </div>

            {/* Progress bar */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Reducción lograda</span>
                <span className="font-bold text-emerald-600">
                  {reductionPercentage.toFixed(1)}%
                </span>
              </div>
              <Progress value={Math.min(100, reductionPercentage)} className="h-4" />
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-4 text-center">
              <div className="p-3 bg-gray-50 rounded-lg">
                <TrendingDown className="w-5 h-5 mx-auto mb-1 text-emerald-600" />
                <p className="text-lg font-bold">{currentReduction.toFixed(1)} kg</p>
                <p className="text-xs text-gray-500">CO₂ reducido</p>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg">
                <Leaf className="w-5 h-5 mx-auto mb-1 text-green-600" />
                <p className="text-lg font-bold">
                  {Math.ceil(currentReduction / 167)}
                </p>
                <p className="text-xs text-gray-500">árboles equivalentes</p>
              </div>
            </div>

            {/* Motivational message */}
            <div className="bg-gradient-to-r from-emerald-50 to-teal-50 p-4 rounded-xl border border-emerald-100">
              <p className="text-sm text-center text-gray-700">
                {reductionPercentage < 10 
                  ? "¡Buen comienzo! Sigue registrando tus acciones eco-friendly."
                  : reductionPercentage < 25
                  ? "¡Excelente progreso! Vas por buen camino."
                  : reductionPercentage < 50
                  ? "¡Increíble! Has reducido significativamente tu huella."
                  : "🎉 ¡Eres un campeón ecológico! Has reducido más de la mitad de tu huella."}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}