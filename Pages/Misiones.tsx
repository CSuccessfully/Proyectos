
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Zap, 
  CheckCircle, 
  Clock,
  Star,
  Gift,
  TrendingUp,
  Sparkles,
  Trophy
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";

const DIFICULTAD_COLORS = {
  facil: { bg: "bg-green-100", text: "text-green-700", border: "border-green-300" },
  media: { bg: "bg-yellow-100", text: "text-yellow-700", border: "border-yellow-300" },
  dificil: { bg: "bg-orange-100", text: "text-orange-700", border: "border-orange-300" },
  extrema: { bg: "bg-red-100", text: "text-red-700", border: "border-red-300" },
};

// Misiones predefinidas que se generan cada día
const MISIONES_TEMPLATE = [
  {
    titulo: "Eco-Commuter",
    descripcion: "Ve en bici o caminando a la universidad hoy",
    tipo_actividad: "transporte_bici,transporte_caminata",
    meta_cantidad: 1,
    recompensa_puntos: 30,
    dificultad: "facil",
    icono: "🚴"
  },
  {
    titulo: "Vegetariano del Día",
    descripcion: "Come vegetariano/vegano en todas tus comidas",
    tipo_actividad: "comida_vegetariana,comida_vegana",
    meta_cantidad: 2,
    recompensa_puntos: 40,
    dificultad: "media",
    icono: "🥗"
  },
  {
    titulo: "Reciclador Pro",
    descripcion: "Recicla al menos 3 tipos de materiales diferentes",
    tipo_actividad: "reciclaje",
    meta_cantidad: 3,
    recompensa_puntos: 50,
    dificultad: "media",
    icono: "♻️"
  },
  {
    titulo: "Ahorro Extremo",
    descripcion: "No uses auto ni pida Uber/Didi en todo el día",
    tipo_actividad: "transporte_bici,transporte_caminata,transporte_publico",
    meta_cantidad: 3,
    recompensa_puntos: 80,
    dificultad: "dificil",
    icono: "🎯"
  },
  {
    titulo: "Guerrero del Planeta",
    descripcion: "Completa 5 actividades eco-friendly diferentes",
    tipo_actividad: "any",
    meta_cantidad: 5,
    recompensa_puntos: 100,
    recompensa_extra: "+50 puntos bonus",
    dificultad: "extrema",
    icono: "👑"
  }
];

export default function Misiones() {
  const [user, setUser] = useState(null);
  const queryClient = useQueryClient();

  const { data: todayMissions = [], isLoading: missionsLoading } = useQuery({
    queryKey: ['daily-missions'],
    queryFn: async () => {
      const today = new Date().toISOString().split('T')[0];
      let missions = await base44.entities.DailyMission.filter({ fecha: today });
      
      // Si no hay misiones para hoy, crear algunas aleatorias
      if (missions.length === 0) {
        // Seleccionar 3 misiones aleatorias
        const selectedMissions = MISIONES_TEMPLATE
          .sort(() => Math.random() - 0.5)
          .slice(0, 3);
        
        for (const mission of selectedMissions) {
          await base44.entities.DailyMission.create({
            ...mission,
            fecha: today
          });
        }
        
        missions = await base44.entities.DailyMission.filter({ fecha: today });
      }
      
      return missions;
    },
  });

  const { data: userActivities = [] } = useQuery({
    queryKey: ['today-activities'],
    queryFn: async () => {
      const today = new Date().toISOString().split('T')[0];
      const user = await base44.auth.me();
      const activities = await base44.entities.Activity.filter({ 
        created_by: user.email,
        fecha: today
      });
      return activities;
    },
  });

  const completeMissionMutation = useMutation({
    mutationFn: async ({ mission, activities }) => {
      const user = await base44.auth.me();
      
      // Actualizar misión
      await base44.entities.DailyMission.update(mission.id, {
        completada_por: [...(mission.completada_por || []), user.email]
      });
      
      // Dar recompensa al usuario
      await base44.auth.updateMe({
        puntos: (user.puntos || 0) + mission.recompensa_puntos
      });
      
      return mission;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['daily-missions']);
      queryClient.invalidateQueries(['today-activities']);
    },
  });

  useEffect(() => {
    const loadUser = async () => {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    };
    loadUser();
  }, []);

  const checkMissionProgress = (mission) => {
    if (!user) return { completed: false, progress: 0 };
    
    const isCompleted = mission.completada_por?.includes(user.email);
    if (isCompleted) return { completed: true, progress: 100 };
    
    let relevantActivities = userActivities;
    
    if (mission.tipo_actividad !== "any") {
      const allowedTypes = mission.tipo_actividad.split(',');
      relevantActivities = userActivities.filter(a => 
        allowedTypes.includes(a.tipo)
      );
    }
    
    const progress = Math.min(100, (relevantActivities.length / mission.meta_cantidad) * 100);
    const canComplete = relevantActivities.length >= mission.meta_cantidad;
    
    return { completed: isCompleted, progress, canComplete };
  };

  if (!user) return <Skeleton className="h-96 w-full" />;

  const completedToday = todayMissions.filter(m => 
    m.completada_por?.includes(user.email)
  ).length;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="text-center">
        <motion.div
          animate={{ rotate: [0, 10, -10, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
        >
          <Zap className="w-16 h-16 mx-auto mb-4 text-yellow-500" />
        </motion.div>
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Misiones Diarias</h1>
        <p className="text-gray-600">Completa retos y gana recompensas épicas ⚡</p>
      </div>

      {/* Daily Progress */}
      <Card className="border-none shadow-xl overflow-hidden">
        <div className="bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 text-white p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-2xl font-bold">Progreso del Día</h3>
              <p className="text-white/80">
                {completedToday} de {todayMissions.length} misiones completadas
              </p>
            </div>
            <div className="text-5xl font-black">{completedToday}/{todayMissions.length}</div>
          </div>
          <Progress 
            value={(completedToday / todayMissions.length) * 100} 
            className="h-4 bg-white/20"
          />
        </div>
      </Card>

      {/* Timer */}
      <Alert className="bg-blue-50 border-blue-200">
        <Clock className="w-4 h-4 text-blue-600" />
        <AlertDescription className="text-blue-800">
          <strong>⏰ Nuevas misiones en:</strong> {new Date(new Date().setHours(24,0,0,0) - Date.now()).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}
        </AlertDescription>
      </Alert>

      {/* Missions List */}
      <div className="space-y-4">
        <AnimatePresence>
          {todayMissions.map((mission, index) => {
            const { completed, progress, canComplete } = checkMissionProgress(mission);
            const diffColors = DIFICULTAD_COLORS[mission.dificultad];
            
            return (
              <motion.div
                key={mission.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className={`border-2 ${diffColors.border} shadow-lg ${completed ? "opacity-70" : ""}`}>
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div className="text-5xl">{mission.icono}</div>
                      
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h3 className="text-xl font-bold text-gray-900 mb-1">
                              {mission.titulo}
                            </h3>
                            <p className="text-gray-600">{mission.descripcion}</p>
                          </div>
                          {completed && (
                            <CheckCircle className="w-8 h-8 text-emerald-500" />
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2 mb-4">
                          <Badge className={`${diffColors.bg} ${diffColors.text}`}>
                            {mission.dificultad.toUpperCase()}
                          </Badge>
                          <Badge className="bg-yellow-100 text-yellow-700">
                            <Star className="w-3 h-3 mr-1" />
                            {mission.recompensa_puntos} pts
                          </Badge>
                          {mission.recompensa_extra && (
                            <Badge className="bg-purple-100 text-purple-700">
                              <Gift className="w-3 h-3 mr-1" />
                              {mission.recompensa_extra}
                            </Badge>
                          )}
                        </div>

                        {!completed && (
                          <>
                            <div className="mb-3">
                              <div className="flex justify-between text-sm mb-1">
                                <span className="text-gray-600">Progreso</span>
                                <span className="font-medium">{progress.toFixed(0)}%</span>
                              </div>
                              <Progress value={progress} className="h-2" />
                            </div>

                            <Button
                              onClick={() => completeMissionMutation.mutate({ mission, activities: userActivities })}
                              disabled={!canComplete || completeMissionMutation.isPending}
                              className={`w-full ${
                                canComplete 
                                  ? "bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700" 
                                  : "bg-gray-300"
                              }`}
                            >
                              {canComplete ? (
                                <>
                                  <Sparkles className="w-4 h-4 mr-2" />
                                  Reclamar Recompensa
                                </>
                              ) : (
                                "Continúa registrando actividades"
                              )}
                            </Button>
                          </>
                        )}

                        {completed && (
                          <div className="text-center py-2 text-emerald-600 font-medium">
                            ✅ ¡Misión Completada!
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* All Completed */}
      {completedToday === todayMissions.length && todayMissions.length > 0 && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200 }}
        >
          <Card className="border-none shadow-2xl bg-gradient-to-r from-purple-500 to-pink-600 text-white">
            <CardContent className="p-8 text-center">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 3, ease: "linear" }}
              >
                <Trophy className="w-20 h-20 mx-auto mb-4" />
              </motion.div>
              <h2 className="text-3xl font-bold mb-2">¡TODAS LAS MISIONES COMPLETADAS!</h2>
              <p className="text-purple-100 text-lg">
                Eres increíble. Vuelve mañana para más desafíos 🎉
              </p>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}
