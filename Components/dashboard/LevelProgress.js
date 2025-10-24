import React from "react";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Trophy, Zap } from "lucide-react";
import { motion } from "framer-motion";

export default function LevelProgress({ user }) {
  const pointsForNextLevel = user.nivel * 100;
  const currentLevelPoints = user.puntos % 100;
  const progress = (currentLevelPoints / pointsForNextLevel) * 100;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
    >
      <Card className="p-6 bg-gradient-to-br from-emerald-500 to-teal-600 text-white border-none shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-2xl font-bold">Nivel {user.nivel}</h3>
              <p className="text-emerald-100 text-sm">Eco-Guerrero</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-3xl font-bold">{user.puntos}</p>
            <p className="text-emerald-100 text-sm">puntos</p>
          </div>
        </div>
        
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="flex items-center gap-1">
              <Zap className="w-4 h-4" />
              Progreso al nivel {user.nivel + 1}
            </span>
            <span className="font-medium">
              {currentLevelPoints}/{pointsForNextLevel}
            </span>
          </div>
          <Progress value={progress} className="h-3 bg-white/20" />
        </div>
      </Card>
    </motion.div>
  );
}