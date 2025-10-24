import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Sparkles, Camera, ArrowLeft } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

import ActivityTypeSelector from "../components/registrar/ActivityTypeSelector";

export default function RegistrarActividad() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  
  const [step, setStep] = useState(1);
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [formData, setFormData] = useState({
    descripcion: "",
    distancia_km: "",
    cantidad: 1,
    fecha: new Date().toISOString().split('T')[0]
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const createActivityMutation = useMutation({
    mutationFn: async (activityData) => {
      const activity = await base44.entities.Activity.create(activityData);
      
      // Update user stats
      const user = await base44.auth.me();
      await base44.auth.updateMe({
        puntos: (user.puntos || 0) + activityData.puntos_ganados,
        co2_ahorrado_total: (user.co2_ahorrado_total || 0) + activityData.co2_ahorrado,
        nivel: Math.floor(((user.puntos || 0) + activityData.puntos_ganados) / 100) + 1
      });
      
      return activity;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['activities']);
      setShowSuccess(true);
      setTimeout(() => {
        navigate(createPageUrl("Dashboard"));
      }, 2000);
    },
  });

  const handleActivitySelect = (activity) => {
    setSelectedActivity(activity);
    setStep(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const co2Multiplier = selectedActivity.value.includes("transporte") 
      ? (parseFloat(formData.distancia_km) || 1)
      : (parseFloat(formData.cantidad) || 1);

    const activityData = {
      tipo: selectedActivity.value,
      descripcion: formData.descripcion,
      distancia_km: parseFloat(formData.distancia_km) || null,
      cantidad: parseFloat(formData.cantidad) || 1,
      co2_ahorrado: selectedActivity.co2 * co2Multiplier,
      puntos_ganados: selectedActivity.points * co2Multiplier,
      fecha: formData.fecha,
      created_by: (await base44.auth.me()).email
    };

    await createActivityMutation.mutateAsync(activityData);
    setIsSubmitting(false);
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center gap-4 mb-6">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => step === 1 ? navigate(createPageUrl("Dashboard")) : setStep(1)}
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Registrar Actividad</h1>
          <p className="text-gray-600">Suma puntos con tus acciones eco-friendly</p>
        </div>
      </div>

      {showSuccess && (
        <Alert className="mb-6 bg-emerald-50 border-emerald-200">
          <Sparkles className="w-4 h-4 text-emerald-600" />
          <AlertDescription className="text-emerald-800 font-medium">
            ¡Actividad registrada! +{selectedActivity.points} puntos ganados 🎉
          </AlertDescription>
        </Alert>
      )}

      {step === 1 ? (
        <div>
          <h2 className="text-xl font-semibold mb-4">Paso 1: Selecciona el tipo de actividad</h2>
          <ActivityTypeSelector
            selectedType={selectedActivity?.value}
            onSelect={handleActivitySelect}
          />
        </div>
      ) : (
        <Card className="border-none shadow-xl">
          <CardHeader className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white">
            <CardTitle className="flex items-center gap-2">
              <selectedActivity.icon className="w-6 h-6" />
              {selectedActivity.label}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="fecha">Fecha</Label>
                <Input
                  id="fecha"
                  type="date"
                  value={formData.fecha}
                  onChange={(e) => setFormData({...formData, fecha: e.target.value})}
                  max={new Date().toISOString().split('T')[0]}
                  required
                />
              </div>

              {selectedActivity.value.includes("transporte") && (
                <div className="space-y-2">
                  <Label htmlFor="distancia">Distancia (km)</Label>
                  <Input
                    id="distancia"
                    type="number"
                    step="0.1"
                    min="0.1"
                    placeholder="Ej: 5.2"
                    value={formData.distancia_km}
                    onChange={(e) => setFormData({...formData, distancia_km: e.target.value})}
                    required
                  />
                  <p className="text-xs text-gray-500">
                    CO₂ ahorrado: {(selectedActivity.co2 * (parseFloat(formData.distancia_km) || 0)).toFixed(2)} kg
                  </p>
                </div>
              )}

              {!selectedActivity.value.includes("transporte") && (
                <div className="space-y-2">
                  <Label htmlFor="cantidad">Cantidad/Veces</Label>
                  <Input
                    id="cantidad"
                    type="number"
                    min="1"
                    value={formData.cantidad}
                    onChange={(e) => setFormData({...formData, cantidad: e.target.value})}
                    required
                  />
                  <p className="text-xs text-gray-500">
                    CO₂ ahorrado: {(selectedActivity.co2 * (parseFloat(formData.cantidad) || 1)).toFixed(2)} kg
                  </p>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="descripcion">Descripción (opcional)</Label>
                <Textarea
                  id="descripcion"
                  placeholder="Cuéntanos más sobre esta acción..."
                  value={formData.descripcion}
                  onChange={(e) => setFormData({...formData, descripcion: e.target.value})}
                  rows={3}
                />
              </div>

              <div className="flex gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStep(1)}
                  className="flex-1"
                  disabled={isSubmitting}
                >
                  Cambiar Actividad
                </Button>
                <Button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Guardando..." : "Registrar Actividad"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}