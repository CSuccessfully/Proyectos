import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card, CardContent } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { 
  Car, 
  Plane, 
  Zap, 
  Utensils, 
  ShoppingBag,
  ArrowLeft,
  ArrowRight,
  Calculator,
  Leaf,
  TrendingDown,
  AlertCircle
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { motion, AnimatePresence } from "framer-motion";

import StepIndicator from "../components/calculadora/StepIndicator";
import QuestionCard from "../components/calculadora/QuestionCard";

const STEPS = ["Transporte", "Energía", "Alimentación", "Consumo", "Resultados"];

export default function CalculadoraCarbono() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({
    transporte_auto_km_semana: "",
    transporte_publico_horas_semana: "",
    vuelos_al_ano: "",
    electricidad_kwh_mes: "",
    gas_uso: "medio",
    comidas_carne_semana: "",
    desperdicio_comida: "medio",
    compras_ropa_mes: "",
    reciclaje: true
  });
  const [calculatedProfile, setCalculatedProfile] = useState(null);

  const { data: existingProfile } = useQuery({
    queryKey: ['carbon-profile'],
    queryFn: async () => {
      const user = await base44.auth.me();
      const profiles = await base44.entities.CarbonProfile.filter({ created_by: user.email });
      return profiles[0] || null;
    },
  });

  const saveProfileMutation = useMutation({
    mutationFn: async (profileData) => {
      return await base44.entities.CarbonProfile.create(profileData);
    },
    onSuccess: () => {
      navigate(createPageUrl("Dashboard"));
    },
  });

  const calculateFootprint = () => {
    // Fórmulas basadas en promedios de México
    const transporteAutoCO2 = (parseFloat(formData.transporte_auto_km_semana) || 0) * 0.12 * 52; // kg CO2/año
    const transportePublicoCO2 = (parseFloat(formData.transporte_publico_horas_semana) || 0) * 2 * 52; // kg CO2/año
    const vuelosCO2 = (parseFloat(formData.vuelos_al_ano) || 0) * 250; // kg CO2/vuelo promedio
    
    const electricidadCO2 = (parseFloat(formData.electricidad_kwh_mes) || 0) * 0.5 * 12; // kg CO2/año
    const gasMultiplier = { ninguno: 0, bajo: 200, medio: 400, alto: 600 };
    const gasCO2 = gasMultiplier[formData.gas_uso];
    
    const carneCO2 = (parseFloat(formData.comidas_carne_semana) || 0) * 2.5 * 52; // kg CO2/año
    const desperdicioMultiplier = { bajo: 50, medio: 150, alto: 300 };
    const desperdicioCO2 = desperdicioMultiplier[formData.desperdicio_comida];
    
    const ropaCO2 = (parseFloat(formData.compras_ropa_mes) || 0) * 10 * 12; // kg CO2/año
    const reciclajeReduction = formData.reciclaje ? 0.9 : 1; // 10% reducción si recicla
    
    const totalAnual = (transporteAutoCO2 + transportePublicoCO2 + vuelosCO2 + 
                        electricidadCO2 + gasCO2 + carneCO2 + desperdicioCO2 + ropaCO2) * reciclajeReduction;
    const totalMensual = totalAnual / 12;
    
    return {
      huella_anual_kg: Math.round(totalAnual),
      huella_mensual_kg: Math.round(totalMensual)
    };
  };

  const handleNext = () => {
    if (currentStep < STEPS.length - 2) {
      setCurrentStep(currentStep + 1);
    } else if (currentStep === STEPS.length - 2) {
      // Calcular antes de mostrar resultados
      const calculated = calculateFootprint();
      setCalculatedProfile(calculated);
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSave = async () => {
    const calculated = calculateFootprint();
    const profileData = {
      ...formData,
      ...calculated,
      fecha_calculo: new Date().toISOString().split('T')[0]
    };
    await saveProfileMutation.mutateAsync(profileData);
  };

  const canProceed = () => {
    switch(currentStep) {
      case 0:
        return formData.transporte_auto_km_semana !== "" || 
               formData.transporte_publico_horas_semana !== "" || 
               formData.vuelos_al_ano !== "";
      case 1:
        return formData.electricidad_kwh_mes !== "";
      case 2:
        return formData.comidas_carne_semana !== "";
      case 3:
        return formData.compras_ropa_mes !== "";
      default:
        return true;
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center gap-4 mb-6">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate(createPageUrl("Dashboard"))}
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Calculadora de Huella de Carbono</h1>
          <p className="text-gray-600">Descubre tu impacto ambiental actual</p>
        </div>
      </div>

      {existingProfile && currentStep === 0 && (
        <Alert className="mb-6 bg-blue-50 border-blue-200">
          <AlertCircle className="w-4 h-4 text-blue-600" />
          <AlertDescription className="text-blue-800">
            Ya tienes un perfil calculado. Puedes actualizarlo completando el formulario nuevamente.
          </AlertDescription>
        </Alert>
      )}

      <StepIndicator currentStep={currentStep} totalSteps={STEPS.length} steps={STEPS} />

      <AnimatePresence mode="wait">
        {currentStep === 0 && (
          <QuestionCard
            icon={Car}
            title="Transporte"
            description="¿Cómo te desplazas normalmente?"
            color="from-blue-400 to-cyan-500"
          >
            <div className="space-y-6">
              <div>
                <Label htmlFor="auto">¿Cuántos kilómetros manejas en auto a la semana?</Label>
                <Input
                  id="auto"
                  type="number"
                  min="0"
                  placeholder="Ej: 50"
                  value={formData.transporte_auto_km_semana}
                  onChange={(e) => setFormData({...formData, transporte_auto_km_semana: e.target.value})}
                  className="mt-2"
                />
                <p className="text-xs text-gray-500 mt-1">Incluye viajes a la universidad, trabajo, etc.</p>
              </div>

              <div>
                <Label htmlFor="publico">¿Cuántas horas usas transporte público a la semana?</Label>
                <Input
                  id="publico"
                  type="number"
                  min="0"
                  placeholder="Ej: 10"
                  value={formData.transporte_publico_horas_semana}
                  onChange={(e) => setFormData({...formData, transporte_publico_horas_semana: e.target.value})}
                  className="mt-2"
                />
                <p className="text-xs text-gray-500 mt-1">Metro, autobús, metrobús, etc.</p>
              </div>

              <div>
                <Label htmlFor="vuelos">¿Cuántos vuelos tomas al año?</Label>
                <Input
                  id="vuelos"
                  type="number"
                  min="0"
                  placeholder="Ej: 2"
                  value={formData.vuelos_al_ano}
                  onChange={(e) => setFormData({...formData, vuelos_al_ano: e.target.value})}
                  className="mt-2"
                />
                <p className="text-xs text-gray-500 mt-1">Viajes redondos cuentan como 2 vuelos</p>
              </div>
            </div>
          </QuestionCard>
        )}

        {currentStep === 1 && (
          <QuestionCard
            icon={Zap}
            title="Consumo de Energía"
            description="¿Cuánta energía consumes en casa?"
            color="from-yellow-400 to-orange-500"
          >
            <div className="space-y-6">
              <div>
                <Label htmlFor="electricidad">Consumo eléctrico mensual (kWh)</Label>
                <Input
                  id="electricidad"
                  type="number"
                  min="0"
                  placeholder="Ej: 250"
                  value={formData.electricidad_kwh_mes}
                  onChange={(e) => setFormData({...formData, electricidad_kwh_mes: e.target.value})}
                  className="mt-2"
                />
                <p className="text-xs text-gray-500 mt-1">Revisa tu recibo de luz (promedio mexicano: 250 kWh)</p>
              </div>

              <div>
                <Label>Uso de gas (estufa, calentador)</Label>
                <RadioGroup 
                  value={formData.gas_uso} 
                  onValueChange={(value) => setFormData({...formData, gas_uso: value})}
                  className="mt-3 space-y-3"
                >
                  <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-gray-50 cursor-pointer">
                    <RadioGroupItem value="ninguno" id="gas-ninguno" />
                    <Label htmlFor="gas-ninguno" className="flex-1 cursor-pointer">
                      <span className="font-medium">Ninguno</span>
                      <p className="text-xs text-gray-500">No uso gas</p>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-gray-50 cursor-pointer">
                    <RadioGroupItem value="bajo" id="gas-bajo" />
                    <Label htmlFor="gas-bajo" className="flex-1 cursor-pointer">
                      <span className="font-medium">Bajo</span>
                      <p className="text-xs text-gray-500">Uso mínimo, solo cocinar</p>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-gray-50 cursor-pointer">
                    <RadioGroupItem value="medio" id="gas-medio" />
                    <Label htmlFor="gas-medio" className="flex-1 cursor-pointer">
                      <span className="font-medium">Medio</span>
                      <p className="text-xs text-gray-500">Cocinar y calentador ocasional</p>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-gray-50 cursor-pointer">
                    <RadioGroupItem value="alto" id="gas-alto" />
                    <Label htmlFor="gas-alto" className="flex-1 cursor-pointer">
                      <span className="font-medium">Alto</span>
                      <p className="text-xs text-gray-500">Uso frecuente de calefacción/calentador</p>
                    </Label>
                  </div>
                </RadioGroup>
              </div>
            </div>
          </QuestionCard>
        )}

        {currentStep === 2 && (
          <QuestionCard
            icon={Utensils}
            title="Alimentación"
            description="¿Qué comes normalmente?"
            color="from-green-400 to-emerald-500"
          >
            <div className="space-y-6">
              <div>
                <Label htmlFor="carne">¿Cuántas comidas con carne consumes a la semana?</Label>
                <Input
                  id="carne"
                  type="number"
                  min="0"
                  max="21"
                  placeholder="Ej: 10"
                  value={formData.comidas_carne_semana}
                  onChange={(e) => setFormData({...formData, comidas_carne_semana: e.target.value})}
                  className="mt-2"
                />
                <p className="text-xs text-gray-500 mt-1">Incluye res, cerdo, pollo, pescado (máximo 21)</p>
              </div>

              <div>
                <Label>Desperdicio de comida</Label>
                <RadioGroup 
                  value={formData.desperdicio_comida} 
                  onValueChange={(value) => setFormData({...formData, desperdicio_comida: value})}
                  className="mt-3 space-y-3"
                >
                  <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-gray-50 cursor-pointer">
                    <RadioGroupItem value="bajo" id="desperdicio-bajo" />
                    <Label htmlFor="desperdicio-bajo" className="flex-1 cursor-pointer">
                      <span className="font-medium">Bajo</span>
                      <p className="text-xs text-gray-500">Casi no tiro comida</p>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-gray-50 cursor-pointer">
                    <RadioGroupItem value="medio" id="desperdicio-medio" />
                    <Label htmlFor="desperdicio-medio" className="flex-1 cursor-pointer">
                      <span className="font-medium">Medio</span>
                      <p className="text-xs text-gray-500">A veces desperdicio comida</p>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-gray-50 cursor-pointer">
                    <RadioGroupItem value="alto" id="desperdicio-alto" />
                    <Label htmlFor="desperdicio-alto" className="flex-1 cursor-pointer">
                      <span className="font-medium">Alto</span>
                      <p className="text-xs text-gray-500">Frecuentemente tiro comida</p>
                    </Label>
                  </div>
                </RadioGroup>
              </div>
            </div>
          </QuestionCard>
        )}

        {currentStep === 3 && (
          <QuestionCard
            icon={ShoppingBag}
            title="Hábitos de Consumo"
            description="¿Cómo son tus compras?"
            color="from-pink-400 to-rose-500"
          >
            <div className="space-y-6">
              <div>
                <Label htmlFor="ropa">¿Cuántas prendas de ropa nueva compras al mes?</Label>
                <Input
                  id="ropa"
                  type="number"
                  min="0"
                  placeholder="Ej: 2"
                  value={formData.compras_ropa_mes}
                  onChange={(e) => setFormData({...formData, compras_ropa_mes: e.target.value})}
                  className="mt-2"
                />
                <p className="text-xs text-gray-500 mt-1">Promedio mensual de prendas nuevas</p>
              </div>

              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <Label htmlFor="reciclaje" className="font-medium">¿Reciclas regularmente?</Label>
                  <p className="text-xs text-gray-500 mt-1">Separas basura, reutilizas, etc.</p>
                </div>
                <input
                  id="reciclaje"
                  type="checkbox"
                  checked={formData.reciclaje}
                  onChange={(e) => setFormData({...formData, reciclaje: e.target.checked})}
                  className="w-5 h-5 text-emerald-600 rounded"
                />
              </div>
            </div>
          </QuestionCard>
        )}

        {currentStep === 4 && calculatedProfile && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <Card className="border-none shadow-2xl overflow-hidden">
              <div className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white p-8 text-center">
                <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Calculator className="w-10 h-10" />
                </div>
                <h2 className="text-3xl font-bold mb-2">Tu Huella de Carbono</h2>
                <p className="text-emerald-100">Punto de partida para tu viaje eco-friendly</p>
              </div>

              <CardContent className="p-8">
                <div className="grid md:grid-cols-2 gap-6 mb-8">
                  <div className="text-center p-6 bg-gradient-to-br from-orange-50 to-red-50 rounded-2xl">
                    <Leaf className="w-12 h-12 mx-auto mb-3 text-orange-600" />
                    <p className="text-sm text-gray-600 mb-1">Huella Anual</p>
                    <p className="text-4xl font-bold text-gray-900">{calculatedProfile.huella_anual_kg.toLocaleString()}</p>
                    <p className="text-sm text-gray-500 mt-1">kg CO₂/año</p>
                  </div>

                  <div className="text-center p-6 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl">
                    <TrendingDown className="w-12 h-12 mx-auto mb-3 text-blue-600" />
                    <p className="text-sm text-gray-600 mb-1">Huella Mensual</p>
                    <p className="text-4xl font-bold text-gray-900">{calculatedProfile.huella_mensual_kg.toLocaleString()}</p>
                    <p className="text-sm text-gray-500 mt-1">kg CO₂/mes</p>
                  </div>
                </div>

                <Alert className="mb-6 bg-emerald-50 border-emerald-200">
                  <AlertCircle className="w-4 h-4 text-emerald-600" />
                  <AlertDescription className="text-emerald-800">
                    <strong>¿Qué significa esto?</strong><br />
                    El promedio en México es de ~4,500 kg CO₂/año. 
                    {calculatedProfile.huella_anual_kg > 4500 
                      ? " Tu huella está por encima del promedio - ¡hay mucho espacio para mejorar!"
                      : " ¡Estás por debajo del promedio! Aún puedes reducir más."
                    }
                  </AlertDescription>
                </Alert>

                <div className="bg-gray-50 rounded-xl p-6 mb-6">
                  <h3 className="font-bold text-lg mb-4">Equivalencias</h3>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">🌳 Árboles necesarios para compensar:</span>
                      <span className="font-bold">{Math.ceil(calculatedProfile.huella_anual_kg / 167)} árboles</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">🚗 Equivalente a conducir:</span>
                      <span className="font-bold">{Math.round(calculatedProfile.huella_anual_kg / 0.12)} km</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">⚡ Consumo eléctrico de:</span>
                      <span className="font-bold">{Math.round(calculatedProfile.huella_anual_kg / 0.5)} kWh</span>
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl p-6 text-center">
                  <p className="text-lg mb-2">🎯 ¡Ahora comienza tu reto!</p>
                  <p className="text-emerald-100 text-sm">
                    Usa EcoTrack para registrar tus acciones sostenibles y reduce tu huella paso a paso.
                    Cada pequeña acción cuenta.
                  </p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navigation Buttons */}
      <div className="flex gap-4 mt-6">
        {currentStep > 0 && currentStep < STEPS.length - 1 && (
          <Button
            variant="outline"
            onClick={handleBack}
            className="flex-1"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Anterior
          </Button>
        )}
        
        {currentStep < STEPS.length - 2 && (
          <Button
            onClick={handleNext}
            disabled={!canProceed()}
            className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700"
          >
            Siguiente
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        )}

        {currentStep === STEPS.length - 2 && (
          <Button
            onClick={handleNext}
            disabled={!canProceed()}
            className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700"
          >
            <Calculator className="w-4 h-4 mr-2" />
            Calcular Mi Huella
          </Button>
        )}

        {currentStep === STEPS.length - 1 && (
          <Button
            onClick={handleSave}
            className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700"
            disabled={saveProfileMutation.isPending}
          >
            {saveProfileMutation.isPending ? "Guardando..." : "Guardar y Comenzar"}
          </Button>
        )}
      </div>
    </div>
  );
}