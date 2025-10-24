import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Award, 
  TrendingUp, 
  Calendar,
  Edit,
  Save,
  X,
  Leaf,
  Trophy,
  Target
} from "lucide-react";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { es } from "date-fns/locale";

const ACHIEVEMENTS = [
  { id: "first_activity", name: "Primera Acción", description: "Registra tu primera actividad", icon: "🌱" },
  { id: "eco_novice", name: "Novato Eco", description: "Alcanza 100 puntos", icon: "🌿" },
  { id: "carbon_saver", name: "Ahorrador de CO₂", description: "Ahorra 10 kg de CO₂", icon: "💚" },
  { id: "week_warrior", name: "Guerrero Semanal", description: "7 días consecutivos", icon: "⚡" },
  { id: "bike_master", name: "Maestro Ciclista", description: "10 viajes en bici", icon: "🚴" },
  { id: "eco_champion", name: "Campeón Ecológico", description: "Alcanza nivel 5", icon: "🏆" },
  { id: "recycling_hero", name: "Héroe del Reciclaje", description: "20 actividades de reciclaje", icon: "♻️" },
  { id: "tree_planter", name: "Plantador", description: "Planta 5 árboles", icon: "🌳" },
  { id: "veggie_lover", name: "Amante Veggie", description: "15 comidas vegetarianas", icon: "🥗" },
];

const AVATAR_COLORS = [
  "#10b981", "#3b82f6", "#8b5cf6", "#ec4899", "#f59e0b", 
  "#14b8a6", "#6366f1", "#ef4444", "#06b6d4"
];

export default function MiPerfil() {
  const [user, setUser] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedData, setEditedData] = useState({});
  const queryClient = useQueryClient();

  const { data: activities = [], isLoading: activitiesLoading } = useQuery({
    queryKey: ['user-activities'],
    queryFn: async () => {
      const user = await base44.auth.me();
      return await base44.entities.Activity.filter({ created_by: user.email }, "-created_date");
    },
  });

  useEffect(() => {
    const loadUser = async () => {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
      setEditedData({
        universidad: currentUser.universidad || "",
        carrera: currentUser.carrera || ""
      });
    };
    loadUser();
  }, []);

  const updateProfileMutation = useMutation({
    mutationFn: (data) => base44.auth.updateMe(data),
    onSuccess: async () => {
      const updatedUser = await base44.auth.me();
      setUser(updatedUser);
      setIsEditing(false);
      queryClient.invalidateQueries(['user']);
    },
  });

  const handleSave = () => {
    updateProfileMutation.mutate(editedData);
  };

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <Skeleton className="h-64 w-full" />
        <div className="grid md:grid-cols-2 gap-6">
          <Skeleton className="h-48" />
          <Skeleton className="h-48" />
        </div>
      </div>
    );
  }

  const unlockedAchievements = user.logros || [];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Profile Header Card */}
      <Card className="border-none shadow-xl overflow-hidden">
        <div className="h-32 bg-gradient-to-r from-emerald-500 to-teal-600" />
        <CardContent className="relative -mt-16 px-6 pb-6">
          <div className="flex flex-col md:flex-row gap-6 items-start">
            <Avatar className="w-32 h-32 border-4 border-white shadow-xl">
              <AvatarFallback 
                className="text-4xl font-bold text-white"
                style={{ backgroundColor: user.avatar_color || "#10b981" }}
              >
                {user.full_name?.[0] || "U"}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1">
              <div className="bg-white rounded-2xl p-6 shadow-lg -mt-4">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h1 className="text-3xl font-bold text-gray-900 mb-1">{user.full_name}</h1>
                    <p className="text-gray-500">{user.email}</p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsEditing(!isEditing)}
                  >
                    {isEditing ? <X className="w-4 h-4 mr-2" /> : <Edit className="w-4 h-4 mr-2" />}
                    {isEditing ? "Cancelar" : "Editar"}
                  </Button>
                </div>

                {isEditing ? (
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="universidad">Universidad</Label>
                      <Input
                        id="universidad"
                        value={editedData.universidad}
                        onChange={(e) => setEditedData({...editedData, universidad: e.target.value})}
                        placeholder="Ej: UNAM, IPN, ITESM..."
                      />
                    </div>
                    <div>
                      <Label htmlFor="carrera">Carrera</Label>
                      <Input
                        id="carrera"
                        value={editedData.carrera}
                        onChange={(e) => setEditedData({...editedData, carrera: e.target.value})}
                        placeholder="Ej: Ingeniería Ambiental"
                      />
                    </div>
                    <div>
                      <Label>Color de Avatar</Label>
                      <div className="flex gap-2 mt-2">
                        {AVATAR_COLORS.map(color => (
                          <button
                            key={color}
                            onClick={() => setEditedData({...editedData, avatar_color: color})}
                            className={`w-8 h-8 rounded-full border-2 ${
                              (editedData.avatar_color || user.avatar_color) === color 
                                ? "border-gray-900 scale-110" 
                                : "border-gray-200"
                            } transition-transform`}
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </div>
                    </div>
                    <Button 
                      onClick={handleSave}
                      className="w-full bg-gradient-to-r from-emerald-500 to-teal-600"
                    >
                      <Save className="w-4 h-4 mr-2" />
                      Guardar Cambios
                    </Button>
                  </div>
                ) : (
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-500">Universidad</p>
                      <p className="font-medium">{user.universidad || "No especificada"}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Carrera</p>
                      <p className="font-medium">{user.carrera || "No especificada"}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats Grid */}
      <div className="grid md:grid-cols-3 gap-6">
        <Card className="border-none shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center">
                <Trophy className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Nivel</p>
                <p className="text-2xl font-bold text-gray-900">{user.nivel || 1}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-400 to-cyan-500 flex items-center justify-center">
                <Target className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Puntos</p>
                <p className="text-2xl font-bold text-gray-900">{user.puntos || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center">
                <Leaf className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-gray-500">CO₂ Ahorrado</p>
                <p className="text-2xl font-bold text-gray-900">
                  {(user.co2_ahorrado_total || 0).toFixed(1)} kg
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Achievements */}
      <Card className="border-none shadow-lg">
        <CardHeader className="border-b border-gray-100">
          <CardTitle className="flex items-center gap-2">
            <Award className="w-5 h-5 text-emerald-600" />
            Logros ({unlockedAchievements.length}/{ACHIEVEMENTS.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {ACHIEVEMENTS.map((achievement, index) => {
              const isUnlocked = unlockedAchievements.includes(achievement.id);
              return (
                <motion.div
                  key={achievement.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                  className={`text-center p-4 rounded-2xl transition-all ${
                    isUnlocked 
                      ? "bg-gradient-to-br from-emerald-50 to-teal-50 border-2 border-emerald-200" 
                      : "bg-gray-50 opacity-50"
                  }`}
                >
                  <div className="text-4xl mb-2">
                    {isUnlocked ? achievement.icon : "🔒"}
                  </div>
                  <h4 className="font-semibold text-sm mb-1">{achievement.name}</h4>
                  <p className="text-xs text-gray-600">{achievement.description}</p>
                </motion.div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Activity History */}
      <Card className="border-none shadow-lg">
        <CardHeader className="border-b border-gray-100">
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-emerald-600" />
            Historial de Actividades ({activities.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          {activities.length === 0 ? (
            <p className="text-center text-gray-400 py-8">
              Aún no has registrado actividades
            </p>
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {activities.slice(0, 20).map((activity, index) => (
                <motion.div
                  key={activity.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.02 }}
                  className="flex justify-between items-center p-3 bg-gray-50 rounded-lg hover:bg-emerald-50 transition-colors"
                >
                  <div>
                    <p className="font-medium text-sm">
                      {activity.tipo.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </p>
                    <p className="text-xs text-gray-500">
                      {format(new Date(activity.fecha), "d 'de' MMMM, yyyy", { locale: es })}
                    </p>
                  </div>
                  <div className="text-right">
                    <Badge className="bg-emerald-100 text-emerald-700">
                      +{activity.puntos_ganados} pts
                    </Badge>
                    <p className="text-xs text-gray-500 mt-1">
                      {activity.co2_ahorrado.toFixed(2)} kg CO₂
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}