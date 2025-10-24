import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Award, Lock } from "lucide-react";
import { motion } from "framer-motion";

const ACHIEVEMENTS = [
  { id: "first_activity", name: "Primera Acción", description: "Registra tu primera actividad", icon: "🌱", requiredPoints: 0 },
  { id: "eco_novice", name: "Novato Eco", description: "Alcanza 100 puntos", icon: "🌿", requiredPoints: 100 },
  { id: "carbon_saver", name: "Ahorrador de CO₂", description: "Ahorra 10 kg de CO₂", icon: "💚", requiredPoints: 0, requiredCO2: 10 },
  { id: "week_warrior", name: "Guerrero Semanal", description: "7 días consecutivos", icon: "⚡", requiredPoints: 0 },
  { id: "bike_master", name: "Maestro Ciclista", description: "10 viajes en bici", icon: "🚴", requiredPoints: 0 },
  { id: "eco_champion", name: "Campeón Ecológico", description: "Alcanza nivel 5", icon: "🏆", requiredPoints: 500 },
];

export default function AchievementsBadges({ user }) {
  const unlockedAchievements = user.logros || [];
  const displayAchievements = ACHIEVEMENTS.slice(0, 6);

  return (
    <Card className="border-none shadow-lg">
      <CardHeader className="border-b border-gray-100">
        <CardTitle className="text-xl font-bold flex items-center gap-2">
          <Award className="w-5 h-5 text-emerald-600" />
          Logros
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        <div className="grid grid-cols-3 gap-4">
          {displayAchievements.map((achievement, index) => {
            const isUnlocked = unlockedAchievements.includes(achievement.id);
            return (
              <motion.div
                key={achievement.id}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
                className="text-center"
              >
                <div
                  className={`w-16 h-16 mx-auto rounded-2xl flex items-center justify-center text-3xl mb-2 transition-all duration-300 ${
                    isUnlocked
                      ? "bg-gradient-to-br from-emerald-100 to-teal-100 shadow-lg scale-105"
                      : "bg-gray-100 grayscale opacity-50"
                  }`}
                >
                  {isUnlocked ? achievement.icon : <Lock className="w-6 h-6 text-gray-400" />}
                </div>
                <p className={`text-xs font-medium ${isUnlocked ? "text-gray-900" : "text-gray-400"}`}>
                  {achievement.name}
                </p>
              </motion.div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}