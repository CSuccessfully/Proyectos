import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Bike, 
  Lightbulb, 
  Droplet, 
  Recycle, 
  ShoppingBag, 
  TreePine,
  Leaf,
  Wind,
  Sun,
  Battery
} from "lucide-react";
import { motion } from "framer-motion";

const tips = [
  {
    category: "Transporte",
    icon: Bike,
    color: "from-blue-400 to-cyan-500",
    items: [
      "Usa la bicicleta o camina para distancias cortas - ahorras hasta 2kg de CO₂ por cada 10km",
      "Comparte auto con compañeros - reduce emisiones hasta 50%",
      "Usa transporte público en lugar de auto particular",
      "Planifica tus rutas para hacer múltiples actividades en un solo viaje"
    ]
  },
  {
    category: "Energía",
    icon: Lightbulb,
    color: "from-yellow-400 to-orange-500",
    items: [
      "Apaga luces al salir de una habitación",
      "Desconecta cargadores cuando no los uses - siguen consumiendo energía",
      "Usa focos LED - consumen 80% menos energía",
      "Aprovecha la luz natural durante el día",
      "Configura tu computadora en modo ahorro de energía"
    ]
  },
  {
    category: "Agua",
    icon: Droplet,
    color: "from-cyan-400 to-blue-500",
    items: [
      "Cierra la llave mientras te lavas los dientes - ahorras 12 litros",
      "Toma duchas cortas de 5 minutos máximo",
      "Reutiliza el agua de lavar verduras para plantas",
      "Reporta fugas de agua inmediatamente"
    ]
  },
  {
    category: "Reciclaje",
    icon: Recycle,
    color: "from-green-400 to-emerald-500",
    items: [
      "Separa orgánicos de inorgánicos",
      "Enjuaga envases antes de reciclarlos",
      "Aplasta botellas y cajas para ahorrar espacio",
      "Lleva tus propias bolsas reutilizables al supermercado"
    ]
  },
  {
    category: "Alimentación",
    icon: Leaf,
    color: "from-lime-400 to-green-500",
    items: [
      "Come más vegetales - producir carne genera 15x más CO₂",
      "Compra productos locales y de temporada",
      "Reduce el desperdicio de comida - planifica tus compras",
      "Lleva tu lunch en recipientes reutilizables",
      "Evita comprar agua embotellada - usa tu termo"
    ]
  },
  {
    category: "Compras",
    icon: ShoppingBag,
    color: "from-pink-400 to-rose-500",
    items: [
      "Compra solo lo que necesitas",
      "Elige productos con menos empaque",
      "Prefiere productos de empresas sustentables",
      "Repara antes de reemplazar",
      "Compra de segunda mano cuando sea posible"
    ]
  }
];

export default function Consejos() {
  return (
    <div className="max-w-5xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Consejos Ecológicos</h1>
        <p className="text-gray-600">Pequeñas acciones, gran impacto</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {tips.map((tipCategory, categoryIndex) => {
          const Icon = tipCategory.icon;
          
          return (
            <motion.div
              key={tipCategory.category}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: categoryIndex * 0.1 }}
            >
              <Card className="border-none shadow-lg hover:shadow-xl transition-shadow duration-300 h-full">
                <CardHeader className={`bg-gradient-to-r ${tipCategory.color} text-white`}>
                  <CardTitle className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                      <Icon className="w-6 h-6" />
                    </div>
                    {tipCategory.category}
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <ul className="space-y-3">
                    {tipCategory.items.map((tip, index) => (
                      <motion.li
                        key={index}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: categoryIndex * 0.1 + index * 0.05 }}
                        className="flex gap-3 text-sm text-gray-700"
                      >
                        <span className="text-emerald-500 font-bold">•</span>
                        <span>{tip}</span>
                      </motion.li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Additional Info Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="mt-8"
      >
        <Card className="border-none shadow-lg bg-gradient-to-r from-emerald-500 to-teal-600 text-white">
          <CardContent className="p-8">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center flex-shrink-0">
                <TreePine className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-xl font-bold mb-2">¿Sabías que...?</h3>
                <p className="text-emerald-50 leading-relaxed">
                  Un estudiante promedio en México genera aproximadamente <strong>4.5 toneladas de CO₂</strong> al año. 
                  Con pequeños cambios en tu rutina diaria, puedes reducir tu huella de carbono hasta en un <strong>40%</strong>. 
                  ¡Cada acción cuenta! 🌍💚
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}