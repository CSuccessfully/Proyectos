import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Leaf, Award, TrendingUp, Plus, Calculator } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";

import StatsCard from "../components/dashboard/StatsCard";
import LevelProgress from "../components/dashboard/LevelProgress";
import RecentActivities from "../components/dashboard/RecentActivities";
import AchievementsBadges from "../components/dashboard/AchievementsBadges";
import CarbonComparison from "../components/dashboard/CarbonComparison";

export default function Dashboard() {
  const [user, setUser] = useState(null);

  const { data: activities = [], isLoading: activitiesLoading } = useQuery({
    queryKey: ['activities'],
    queryFn: () => base44.entities.Activity.list("-created_date", 10),
  });

  const { data: carbonProfile } = useQuery({
    queryKey: ['carbon-profile'],
    queryFn: async () => {
      const user = await base44.auth.me();
      const profiles = await base44.entities.CarbonProfile.filter({ created_by: user.email });
      return profiles[0] || null;
    },
  });

  useEffect(() => {
    const loadUser = async () => {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    };
    loadUser();
  }, []);

  const thisWeekActivities = activities.filter(activity => {
    const activityDate = new Date(activity.fecha);
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return activityDate >= weekAgo;
  });

  if (!user) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-32 w-full" />
        <div className="grid md:grid-cols-3 gap-6">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
            ¡Hola, {user.full_name?.split(' ')[0]}! 👋
          </h1>
          <p className="text-gray-600">
            Has ahorrado <span className="font-bold text-emerald-600">{user.co2_ahorrado_total?.toFixed(2) || 0} kg</span> de CO₂ hasta ahora
          </p>
        </div>
        <Link to={createPageUrl("RegistrarActividad")}>
          <Button className="bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 shadow-lg shadow-emerald-200">
            <Plus className="w-5 h-5 mr-2" />
            Registrar Actividad
          </Button>
        </Link>
      </div>

      {/* Calculator CTA */}
      {!carbonProfile && (
        <Alert className="bg-gradient-to-r from-purple-50 to-pink-50 border-purple-200">
          <Calculator className="w-4 h-4 text-purple-600" />
          <AlertDescription className="flex items-center justify-between">
            <span className="text-purple-800">
              <strong>¿Cuál es tu huella de carbono actual?</strong> Descúbrelo con nuestra calculadora
            </span>
            <Link to={createPageUrl("CalculadoraCarbono")}>
              <Button variant="outline" size="sm" className="ml-4">
                Calcular Ahora
              </Button>
            </Link>
          </AlertDescription>
        </Alert>
      )}

      {/* Level Progress */}
      <LevelProgress user={user} />

      {/* Stats Grid */}
      <div className="grid md:grid-cols-3 gap-6">
        <StatsCard
          title="CO₂ Ahorrado Total"
          value={(user.co2_ahorrado_total || 0).toFixed(1)}
          unit="kg"
          icon={Leaf}
          color="bg-emerald-500"
          subtitle="Equivalente a plantar 2 árboles"
          delay={0.1}
        />
        <StatsCard
          title="Actividades Totales"
          value={activities.length}
          icon={Award}
          color="bg-teal-500"
          subtitle="Sigue así, campeón"
          delay={0.2}
        />
        <StatsCard
          title="Esta Semana"
          value={thisWeekActivities.length}
          unit="acciones"
          icon={TrendingUp}
          color="bg-cyan-500"
          subtitle="Últimos 7 días"
          delay={0.3}
        />
      </div>

      {/* Carbon Comparison */}
      {carbonProfile && (
        <CarbonComparison 
          carbonProfile={carbonProfile} 
          currentReduction={user.co2_ahorrado_total || 0}
        />
      )}

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <RecentActivities activities={activities} />
        </div>
        <div>
          <AchievementsBadges user={user} />
        </div>
      </div>
    </div>
  );
}