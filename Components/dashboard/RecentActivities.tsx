import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { 
  Bike, 
  Footprints, 
  Bus, 
  Users, 
  Recycle, 
  Lightbulb, 
  Leaf, 
  Droplet,
  TreePine,
  ShoppingBag,
  RotateCcw
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const activityIcons = {
  transporte_bici: Bike,
  transporte_caminata: Footprints,
  transporte_publico: Bus,
  transporte_compartido: Users,
  reciclaje: Recycle,
  ahorro_energia: Lightbulb,
  comida_vegetariana: Leaf,
  comida_vegana: Leaf,
  compra_local: ShoppingBag,
  reutilizar: RotateCcw,
  ahorro_agua: Droplet,
  plantar_arbol: TreePine
};

const activityLabels = {
  transporte_bici: "Bicicleta",
  transporte_caminata: "Caminata",
  transporte_publico: "Transporte Público",
  transporte_compartido: "Transporte Compartido",
  reciclaje: "Reciclaje",
  ahorro_energia: "Ahorro de Energía",
  comida_vegetariana: "Comida Vegetariana",
  comida_vegana: "Comida Vegana",
  compra_local: "Compra Local",
  reutilizar: "Reutilizar",
  ahorro_agua: "Ahorro de Agua",
  plantar_arbol: "Plantar Árbol"
};

export default function RecentActivities({ activities }) {
  return (
    <Card className="border-none shadow-lg">
      <CardHeader className="border-b border-gray-100">
        <CardTitle className="text-xl font-bold">Actividades Recientes</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <AnimatePresence>
          {activities.length === 0 ? (
            <div className="p-8 text-center text-gray-400">
              <p>Aún no has registrado actividades</p>
              <p className="text-sm mt-1">¡Comienza a registrar tus acciones eco-friendly!</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {activities.map((activity, index) => {
                const Icon = activityIcons[activity.tipo];
                return (
                  <motion.div
                    key={activity.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="p-4 hover:bg-emerald-50/50 transition-colors duration-200"
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-100 to-teal-100 flex items-center justify-center flex-shrink-0">
                        <Icon className="w-5 h-5 text-emerald-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <h4 className="font-semibold text-gray-900">
                            {activityLabels[activity.tipo]}
                          </h4>
                          <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 flex-shrink-0">
                            +{activity.puntos_ganados} pts
                          </Badge>
                        </div>
                        {activity.descripcion && (
                          <p className="text-sm text-gray-600 mb-2">{activity.descripcion}</p>
                        )}
                        <div className="flex items-center gap-3 text-xs text-gray-500">
                          <span className="font-medium text-emerald-600">
                            {activity.co2_ahorrado.toFixed(2)} kg CO₂
                          </span>
                          <span>•</span>
                          <span>{format(new Date(activity.fecha), "d 'de' MMMM", { locale: es })}</span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}