import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Trophy, Medal, Award, Crown } from "lucide-react";
import { motion } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";

export default function Clasificacion() {
  const [currentUser, setCurrentUser] = useState(null);

  const { data: users = [], isLoading } = useQuery({
    queryKey: ['leaderboard'],
    queryFn: async () => {
      const allUsers = await base44.entities.User.list();
      return allUsers.sort((a, b) => (b.puntos || 0) - (a.puntos || 0));
    },
  });

  useEffect(() => {
    const loadUser = async () => {
      const user = await base44.auth.me();
      setCurrentUser(user);
    };
    loadUser();
  }, []);

  const getMedalIcon = (position) => {
    switch(position) {
      case 0: return <Crown className="w-6 h-6 text-yellow-500" />;
      case 1: return <Trophy className="w-6 h-6 text-gray-400" />;
      case 2: return <Medal className="w-6 h-6 text-orange-600" />;
      default: return null;
    }
  };

  const getPositionBadge = (position) => {
    const colors = [
      "bg-gradient-to-r from-yellow-400 to-orange-500 text-white",
      "bg-gradient-to-r from-gray-300 to-gray-400 text-white",
      "bg-gradient-to-r from-orange-400 to-red-500 text-white",
      "bg-emerald-100 text-emerald-700"
    ];
    return colors[Math.min(position, 3)];
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto space-y-4">
        <Skeleton className="h-12 w-64" />
        {[...Array(5)].map((_, i) => (
          <Skeleton key={i} className="h-20 w-full" />
        ))}
      </div>
    );
  }

  const topThreeUsers = users.slice(0, 3);

  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Tabla de Clasificación</h1>
        <p className="text-gray-600">Los mejores eco-guerreros de la comunidad</p>
      </div>

      {/* Top 3 Podium */}
      {topThreeUsers.length > 0 && (
        <div className="grid md:grid-cols-3 gap-4 mb-8">
          {topThreeUsers.length >= 2 && topThreeUsers[1] && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0 }}
              className="md:order-1"
            >
              <Card className="border-none shadow-xl">
                <CardContent className="p-6 text-center">
                  <div className="relative inline-block mb-4">
                    <Avatar className="w-20 h-20 border-4 border-white shadow-lg">
                      <AvatarFallback 
                        className="text-2xl font-bold text-white"
                        style={{ backgroundColor: topThreeUsers[1].avatar_color || "#10b981" }}
                      >
                        {topThreeUsers[1].full_name?.[0] || "U"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="absolute -top-2 -right-2">
                      {getMedalIcon(1)}
                    </div>
                  </div>
                  <h3 className="font-bold text-lg mb-1">{topThreeUsers[1].full_name}</h3>
                  <Badge className={getPositionBadge(1)}>
                    #2
                  </Badge>
                  <div className="mt-4 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Puntos:</span>
                      <span className="font-bold text-emerald-600">{topThreeUsers[1].puntos || 0}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">CO₂ Ahorrado:</span>
                      <span className="font-bold">{(topThreeUsers[1].co2_ahorrado_total || 0).toFixed(1)} kg</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Nivel:</span>
                      <span className="font-bold">{topThreeUsers[1].nivel || 1}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {topThreeUsers[0] && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="md:order-2"
            >
              <Card className="border-none shadow-xl md:scale-110">
                <CardContent className="p-6 text-center">
                  <div className="relative inline-block mb-4">
                    <Avatar className="w-20 h-20 border-4 border-white shadow-lg">
                      <AvatarFallback 
                        className="text-2xl font-bold text-white"
                        style={{ backgroundColor: topThreeUsers[0].avatar_color || "#10b981" }}
                      >
                        {topThreeUsers[0].full_name?.[0] || "U"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="absolute -top-2 -right-2">
                      {getMedalIcon(0)}
                    </div>
                  </div>
                  <h3 className="font-bold text-lg mb-1">{topThreeUsers[0].full_name}</h3>
                  <Badge className={getPositionBadge(0)}>
                    #1
                  </Badge>
                  <div className="mt-4 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Puntos:</span>
                      <span className="font-bold text-emerald-600">{topThreeUsers[0].puntos || 0}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">CO₂ Ahorrado:</span>
                      <span className="font-bold">{(topThreeUsers[0].co2_ahorrado_total || 0).toFixed(1)} kg</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Nivel:</span>
                      <span className="font-bold">{topThreeUsers[0].nivel || 1}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {topThreeUsers.length >= 3 && topThreeUsers[2] && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="md:order-3"
            >
              <Card className="border-none shadow-xl">
                <CardContent className="p-6 text-center">
                  <div className="relative inline-block mb-4">
                    <Avatar className="w-20 h-20 border-4 border-white shadow-lg">
                      <AvatarFallback 
                        className="text-2xl font-bold text-white"
                        style={{ backgroundColor: topThreeUsers[2].avatar_color || "#10b981" }}
                      >
                        {topThreeUsers[2].full_name?.[0] || "U"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="absolute -top-2 -right-2">
                      {getMedalIcon(2)}
                    </div>
                  </div>
                  <h3 className="font-bold text-lg mb-1">{topThreeUsers[2].full_name}</h3>
                  <Badge className={getPositionBadge(2)}>
                    #3
                  </Badge>
                  <div className="mt-4 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Puntos:</span>
                      <span className="font-bold text-emerald-600">{topThreeUsers[2].puntos || 0}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">CO₂ Ahorrado:</span>
                      <span className="font-bold">{(topThreeUsers[2].co2_ahorrado_total || 0).toFixed(1)} kg</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Nivel:</span>
                      <span className="font-bold">{topThreeUsers[2].nivel || 1}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </div>
      )}

      {/* Rest of Rankings */}
      <Card className="border-none shadow-lg">
        <CardHeader className="border-b border-gray-100">
          <CardTitle className="flex items-center gap-2">
            <Award className="w-5 h-5 text-emerald-600" />
            Ranking Completo
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {users.length === 0 ? (
            <div className="p-8 text-center text-gray-400">
              <p>Aún no hay usuarios registrados</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {users.map((user, index) => {
                if (!user || !user.id) return null;
                
                const isCurrentUser = currentUser && user.id === currentUser.id;
                
                return (
                  <motion.div
                    key={user.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className={`p-4 flex items-center gap-4 hover:bg-emerald-50/50 transition-colors ${
                      isCurrentUser ? "bg-emerald-50 border-l-4 border-emerald-500" : ""
                    }`}
                  >
                    <Badge className={`${getPositionBadge(index)} w-10 h-10 flex items-center justify-center rounded-full font-bold`}>
                      {index + 1}
                    </Badge>
                    
                    <Avatar className="w-12 h-12 border-2 border-white shadow">
                      <AvatarFallback 
                        className="font-bold text-white"
                        style={{ backgroundColor: user.avatar_color || "#10b981" }}
                      >
                        {user.full_name?.[0] || "U"}
                      </AvatarFallback>
                    </Avatar>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold text-gray-900 truncate">
                          {user.full_name || "Usuario"}
                        </h4>
                        {isCurrentUser && (
                          <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">
                            Tú
                          </Badge>
                        )}
                      </div>
                      {user.universidad && (
                        <p className="text-sm text-gray-500 truncate">{user.universidad}</p>
                      )}
                    </div>

                    <div className="text-right">
                      <p className="font-bold text-emerald-600">{user.puntos || 0} pts</p>
                      <p className="text-xs text-gray-500">Nivel {user.nivel || 1}</p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}