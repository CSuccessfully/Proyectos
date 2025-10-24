import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Flame, TrendingUp, Award, Calendar, Zap, Crown } from "lucide-react";
import { motion } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function Rachas() {
  const [user, setUser] = useState(null);

  const { data: topStreaks = [], isLoading } = useQuery({
    queryKey: ['top-streaks'],
    queryFn: async () => {
      const users = await base44.entities.User.list();
      return users
        .filter(u => (u.racha_actual || 0) > 0)
        .sort((a, b) => (b.racha_actual || 0) - (a.racha_actual || 0))
        .slice(0, 20);
    },
  });

  useEffect(() => {
    const loadUser = async () => {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    };
    loadUser();
  }, []);

  if (!user) {
    return <Skeleton className="h-96 w-full" />;
  }

  const rachaActual = user.racha_actual || 0;
  const mejorRacha = user.mejor_racha || 0;
  const isOnFire = rachaActual >= 3;
  const isStreak7 = rachaActual >= 7;
  const isStreak30 = rachaActual >= 30;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="text-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200 }}
        >
          <Flame className={`w-20 h-20 mx-auto mb-4 ${
            isStreak30 ? "text-purple-500" : isStreak7 ? "text-orange-500" : isOnFire ? "text-red-500" : "text-gray-300"
          }`} />
        </motion.div>
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Sistema de Rachas</h1>
        <p className="text-gray-600">¡No rompas la cadena! 🔥</p>
      </div>

      {/* User's Current Streak */}
      <Card className="border-none shadow-2xl overflow-hidden">
        <div className={`p-8 text-center ${
          isStreak30 
            ? "bg-gradient-to-r from-purple-500 via-pink-500 to-red-500" 
            : isStreak7 
            ? "bg-gradient-to-r from-orange-500 to-red-500"
            : isOnFire 
            ? "bg-gradient-to-r from-red-500 to-orange-500"
            : "bg-gradient-to-r from-gray-400 to-gray-500"
        } text-white`}>
          <motion.div
            animate={{ rotate: isOnFire ? [0, 10, -10, 0] : 0 }}
            transition={{ repeat: Infinity, duration: 0.5 }}
          >
            <p className="text-8xl font-black mb-4">{rachaActual}</p>
          </motion.div>
          <p className="text-2xl font-bold mb-2">
            {rachaActual === 0 ? "¡Comienza tu racha hoy!" :
             rachaActual === 1 ? "¡Un buen comienzo!" :
             rachaActual < 7 ? "¡Vas bien! 🔥" :
             rachaActual < 30 ? "¡INCREÍBLE! ⚡" :
             "¡ERES UNA LEYENDA! 👑"}
          </p>
          <p className="text-white/80">Días consecutivos registrando actividades</p>
        </div>
        <CardContent className="p-6">
          <div className="grid md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-gray-50 rounded-xl">
              <TrendingUp className="w-8 h-8 mx-auto mb-2 text-emerald-600" />
              <p className="text-sm text-gray-600">Racha Actual</p>
              <p className="text-3xl font-bold text-gray-900">{rachaActual}</p>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-xl">
              <Award className="w-8 h-8 mx-auto mb-2 text-yellow-600" />
              <p className="text-sm text-gray-600">Mejor Racha</p>
              <p className="text-3xl font-bold text-gray-900">{mejorRacha}</p>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-xl">
              <Calendar className="w-8 h-8 mx-auto mb-2 text-blue-600" />
              <p className="text-sm text-gray-600">Última Actividad</p>
              <p className="text-lg font-bold text-gray-900">
                {user.ultima_actividad_fecha ? new Date(user.ultima_actividad_fecha).toLocaleDateString('es-MX') : "Nunca"}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Streak Milestones */}
      <Card className="border-none shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-yellow-500" />
            Hitos de Racha
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="space-y-4">
            {[
              { dias: 3, titulo: "Principiante en Llamas", emoji: "🔥", alcanzado: rachaActual >= 3 },
              { dias: 7, titulo: "Semana Ardiente", emoji: "⚡", alcanzado: rachaActual >= 7 },
              { dias: 14, titulo: "Dos Semanas Imparable", emoji: "💪", alcanzado: rachaActual >= 14 },
              { dias: 30, titulo: "Mes de Fuego", emoji: "👑", alcanzado: rachaActual >= 30 },
              { dias: 60, titulo: "Leyenda de Rachas", emoji: "🏆", alcanzado: rachaActual >= 60 },
              { dias: 100, titulo: "Centurión Ecológico", emoji: "🌟", alcanzado: rachaActual >= 100 },
            ].map((hito, index) => (
              <motion.div
                key={hito.dias}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`flex items-center gap-4 p-4 rounded-xl border-2 ${
                  hito.alcanzado 
                    ? "bg-gradient-to-r from-emerald-50 to-teal-50 border-emerald-300" 
                    : "bg-gray-50 border-gray-200 opacity-60"
                }`}
              >
                <div className={`text-4xl ${hito.alcanzado ? "scale-110" : "grayscale"}`}>
                  {hito.emoji}
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-gray-900">{hito.titulo}</h4>
                  <p className="text-sm text-gray-600">{hito.dias} días consecutivos</p>
                </div>
                {hito.alcanzado && (
                  <Badge className="bg-emerald-500">
                    ✓ Desbloqueado
                  </Badge>
                )}
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Leaderboard */}
      <Card className="border-none shadow-lg">
        <CardHeader className="bg-gradient-to-r from-orange-500 to-red-500 text-white">
          <CardTitle className="flex items-center gap-2">
            <Crown className="w-5 h-5" />
            Top Rachas Activas
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-8">
              <Skeleton className="h-20 w-full" />
            </div>
          ) : topStreaks.length === 0 ? (
            <div className="p-8 text-center text-gray-400">
              Nadie tiene rachas activas aún. ¡Sé el primero!
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {topStreaks.map((streakUser, index) => {
                const isCurrentUser = streakUser.id === user.id;
                return (
                  <motion.div
                    key={streakUser.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className={`p-4 flex items-center gap-4 ${
                      isCurrentUser ? "bg-emerald-50 border-l-4 border-emerald-500" : "hover:bg-gray-50"
                    }`}
                  >
                    <div className={`text-3xl ${index === 0 ? "animate-bounce" : ""}`}>
                      {index === 0 ? "🥇" : index === 1 ? "🥈" : index === 2 ? "🥉" : `#${index + 1}`}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-gray-900">
                          {streakUser.full_name || "Usuario"}
                        </h4>
                        {isCurrentUser && (
                          <Badge variant="outline" className="bg-emerald-50 text-emerald-700">
                            Tú
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-gray-500">{streakUser.universidad || "Universidad"}</p>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-2">
                        <Flame className="w-6 h-6 text-orange-500" />
                        <p className="text-3xl font-black text-orange-600">
                          {streakUser.racha_actual || 0}
                        </p>
                      </div>
                      <p className="text-xs text-gray-500">días</p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Warning */}
      {rachaActual > 0 && (
        <Alert className="bg-red-50 border-red-200">
          <Flame className="w-4 h-4 text-red-600" />
          <AlertDescription className="text-red-800">
            <strong>⚠️ ¡Cuidado!</strong> Si no registras ninguna actividad hoy, perderás tu racha de {rachaActual} días.
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}