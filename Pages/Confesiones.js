import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { 
  MessageCircle, 
  Heart, 
  Send, 
  Shield,
  TrendingUp,
  Sparkles,
  ThumbsUp
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const CATEGORIAS = [
  { value: "fail_eco", label: "Fail Ecológico", emoji: "😅", color: "bg-red-100 text-red-700" },
  { value: "logro_secreto", label: "Logro Secreto", emoji: "🤫", color: "bg-purple-100 text-purple-700" },
  { value: "culpa", label: "Culpa Ambiental", emoji: "😔", color: "bg-orange-100 text-orange-700" },
  { value: "motivacion", label: "Motivación", emoji: "💪", color: "bg-emerald-100 text-emerald-700" },
  { value: "reto", label: "Reto/Desafío", emoji: "🎯", color: "bg-blue-100 text-blue-700" },
];

export default function Confesiones() {
  const [showForm, setShowForm] = useState(false);
  const [newConfession, setNewConfession] = useState({ texto: "", categoria: "fail_eco" });
  const [filterCategoria, setFilterCategoria] = useState("all");
  const queryClient = useQueryClient();

  const { data: confessions = [], isLoading } = useQuery({
    queryKey: ['confessions', filterCategoria],
    queryFn: async () => {
      const allConfessions = await base44.entities.Confession.list("-created_date", 50);
      if (filterCategoria === "all") return allConfessions;
      return allConfessions.filter(c => c.categoria === filterCategoria);
    },
  });

  const createConfessionMutation = useMutation({
    mutationFn: async (data) => {
      const user = await base44.auth.me();
      return await base44.entities.Confession.create({
        ...data,
        universidad: user.universidad || "Sin especificar"
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['confessions']);
      setNewConfession({ texto: "", categoria: "fail_eco" });
      setShowForm(false);
    },
  });

  const likeConfessionMutation = useMutation({
    mutationFn: async (confession) => {
      return await base44.entities.Confession.update(confession.id, {
        likes: (confession.likes || 0) + 1
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['confessions']);
    },
  });

  const handleSubmit = () => {
    if (newConfession.texto.trim().length < 10) {
      alert("Tu confesión debe tener al menos 10 caracteres");
      return;
    }
    createConfessionMutation.mutate(newConfession);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="text-center">
        <MessageCircle className="w-16 h-16 mx-auto mb-4 text-purple-500" />
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Confesiones Anónimas</h1>
        <p className="text-gray-600">Comparte tus fails, logros y sentimientos sin filtro 🤫</p>
      </div>

      {/* New Confession Button */}
      {!showForm && (
        <Button
          onClick={() => setShowForm(true)}
          className="w-full bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 text-white shadow-xl py-6 text-lg"
        >
          <Sparkles className="w-5 h-5 mr-2" />
          Hacer una Confesión Anónima
        </Button>
      )}

      {/* Confession Form */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <Card className="border-none shadow-xl">
              <CardHeader className="bg-gradient-to-r from-purple-500 to-pink-600 text-white">
                <CardTitle className="flex items-center gap-2">
                  <Shield className="w-5 h-5" />
                  100% Anónimo y Seguro
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <Alert className="bg-purple-50 border-purple-200">
                  <Shield className="w-4 h-4 text-purple-600" />
                  <AlertDescription className="text-purple-800">
                    Nadie sabrá quién eres. Tu confesión será completamente anónima.
                  </AlertDescription>
                </Alert>

                <div>
                  <label className="text-sm font-medium mb-2 block">Categoría</label>
                  <Select
                    value={newConfession.categoria}
                    onValueChange={(value) => setNewConfession({...newConfession, categoria: value})}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIAS.map(cat => (
                        <SelectItem key={cat.value} value={cat.value}>
                          {cat.emoji} {cat.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Tu confesión</label>
                  <Textarea
                    placeholder="Ej: 'Hoy tiré basura en la calle porque no había bote cerca... me siento terrible 😔'"
                    value={newConfession.texto}
                    onChange={(e) => setNewConfession({...newConfession, texto: e.target.value})}
                    rows={4}
                    maxLength={500}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    {newConfession.texto.length}/500 caracteres
                  </p>
                </div>

                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    onClick={() => setShowForm(false)}
                    className="flex-1"
                  >
                    Cancelar
                  </Button>
                  <Button
                    onClick={handleSubmit}
                    disabled={createConfessionMutation.isPending}
                    className="flex-1 bg-gradient-to-r from-purple-500 to-pink-600"
                  >
                    <Send className="w-4 h-4 mr-2" />
                    {createConfessionMutation.isPending ? "Publicando..." : "Publicar Confesión"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Filter */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        <Button
          variant={filterCategoria === "all" ? "default" : "outline"}
          size="sm"
          onClick={() => setFilterCategoria("all")}
        >
          Todas
        </Button>
        {CATEGORIAS.map(cat => (
          <Button
            key={cat.value}
            variant={filterCategoria === cat.value ? "default" : "outline"}
            size="sm"
            onClick={() => setFilterCategoria(cat.value)}
            className={filterCategoria === cat.value ? cat.color : ""}
          >
            {cat.emoji} {cat.label}
          </Button>
        ))}
      </div>

      {/* Confessions List */}
      <div className="space-y-4">
        {isLoading ? (
          [...Array(3)].map((_, i) => <Skeleton key={i} className="h-32 w-full" />)
        ) : confessions.length === 0 ? (
          <Card className="border-none shadow-lg">
            <CardContent className="p-12 text-center text-gray-400">
              <MessageCircle className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <p>Aún no hay confesiones en esta categoría</p>
              <p className="text-sm mt-2">¡Sé el primero en confesar!</p>
            </CardContent>
          </Card>
        ) : (
          confessions.map((confession, index) => {
            const categoria = CATEGORIAS.find(c => c.value === confession.categoria);
            return (
              <motion.div
                key={confession.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className="border-none shadow-lg hover:shadow-xl transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div className="text-4xl">{categoria?.emoji || "💭"}</div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-3">
                          <Badge className={categoria?.color}>
                            {categoria?.label}
                          </Badge>
                          <span className="text-xs text-gray-400">
                            {new Date(confession.created_date).toLocaleDateString('es-MX', {
                              day: 'numeric',
                              month: 'short',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </span>
                        </div>
                        <p className="text-gray-800 text-lg leading-relaxed mb-4">
                          {confession.texto}
                        </p>
                        <div className="flex items-center gap-4">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => likeConfessionMutation.mutate(confession)}
                            className="text-gray-600 hover:text-red-500"
                          >
                            <Heart className="w-4 h-4 mr-1" />
                            {confession.likes || 0}
                          </Button>
                          {confession.universidad && (
                            <span className="text-xs text-gray-500">
                              📍 {confession.universidad}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
}