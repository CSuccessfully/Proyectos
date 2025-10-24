import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { 
  Target, 
  Plus, 
  Trophy, 
  Clock,
  CheckCircle,
  XCircle,
  Swords
} from "lucide-react";
import { motion } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const TIPOS_META = [
  { value: "co2_ahorro", label: "CO₂ Ahorrado", unit: "kg" },
  { value: "puntos", label: "Puntos", unit: "pts" },
  { value: "actividades", label: "Actividades", unit: "acciones" },
  { value: "racha", label: "Racha", unit: "días" },
];

export default function Apuestas() {
  const [user, setUser] = useState(null);
  const [showNewBet, setShowNewBet] = useState(false);
  const [newBet, setNewBet] = useState({
    desafio: "",
    tipo_meta: "puntos",
    meta_valor: "",
    apuesta_puntos: "",
    fecha_fin: ""
  });
  const queryClient = useQueryClient();

  const { data: bets = [], isLoading } = useQuery({
    queryKey: ['bets'],
    queryFn: async () => {
      const user = await base44.auth.me();
      const allBets = await base44.entities.Bet.list("-created_date");
      return allBets.filter(bet => 
        bet.creador_email === user.email || 
        bet.retador_email === user.email ||
        bet.estado === "pendiente"
      );
    },
  });

  const createBetMutation = useMutation({
    mutationFn: async (data) => {
      const user = await base44.auth.me();
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      
      return await base44.entities.Bet.create({
        ...data,
        creador_email: user.email,
        creador_nombre: user.full_name,
        fecha_inicio: new Date().toISOString().split('T')[0],
        estado: "pendiente"
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['bets']);
      setShowNewBet(false);
      setNewBet({
        desafio: "",
        tipo_meta: "puntos",
        meta_valor: "",
        apuesta_puntos: "",
        fecha_fin: ""
      });
    },
  });

  const acceptBetMutation = useMutation({
    mutationFn: async (bet) => {
      const user = await base44.auth.me();
      return await base44.entities.Bet.update(bet.id, {
        retador_email: user.email,
        retador_nombre: user.full_name,
        estado: "en_progreso"
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['bets']);
    },
  });

  useEffect(() => {
    const loadUser = async () => {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    };
    loadUser();
  }, []);

  const handleCreateBet = () => {
    if (!newBet.desafio || !newBet.meta_valor || !newBet.apuesta_puntos || !newBet.fecha_fin) {
      alert("Por favor completa todos los campos");
      return;
    }
    createBetMutation.mutate(newBet);
  };

  const myActiveBets = bets.filter(b => 
    (b.creador_email === user?.email || b.retador_email === user?.email) && 
    b.estado === "en_progreso"
  );

  const pendingBets = bets.filter(b => 
    b.estado === "pendiente" && b.creador_email !== user?.email
  );

  if (!user) return <Skeleton className="h-96 w-full" />;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="text-center">
        <Target className="w-16 h-16 mx-auto mb-4 text-orange-500" />
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Apuestas Ecológicas</h1>
        <p className="text-gray-600">Reta a tus amigos y gana puntos 🎯</p>
      </div>

      {/* Stats */}
      <div className="grid md:grid-cols-3 gap-4">
        <Card className="border-none shadow-lg">
          <CardContent className="p-6 text-center">
            <Trophy className="w-10 h-10 mx-auto mb-2 text-yellow-500" />
            <p className="text-3xl font-bold text-gray-900">{user.apuestas_ganadas || 0}</p>
            <p className="text-sm text-gray-600">Ganadas</p>
          </CardContent>
        </Card>
        <Card className="border-none shadow-lg">
          <CardContent className="p-6 text-center">
            <XCircle className="w-10 h-10 mx-auto mb-2 text-red-500" />
            <p className="text-3xl font-bold text-gray-900">{user.apuestas_perdidas || 0}</p>
            <p className="text-sm text-gray-600">Perdidas</p>
          </CardContent>
        </Card>
        <Card className="border-none shadow-lg">
          <CardContent className="p-6 text-center">
            <Swords className="w-10 h-10 mx-auto mb-2 text-purple-500" />
            <p className="text-3xl font-bold text-gray-900">{myActiveBets.length}</p>
            <p className="text-sm text-gray-600">Activas</p>
          </CardContent>
        </Card>
      </div>

      {/* Create New Bet */}
      <Dialog open={showNewBet} onOpenChange={setShowNewBet}>
        <DialogTrigger asChild>
          <Button className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white py-6 text-lg shadow-xl">
            <Plus className="w-5 h-5 mr-2" />
            Crear Nueva Apuesta
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Nueva Apuesta Ecológica</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Descripción del Desafío</Label>
              <Textarea
                placeholder="Ej: ¿Quién ahorra más CO₂ en una semana?"
                value={newBet.desafio}
                onChange={(e) => setNewBet({...newBet, desafio: e.target.value})}
                rows={3}
              />
            </div>

            <div>
              <Label>Tipo de Meta</Label>
              <Select
                value={newBet.tipo_meta}
                onValueChange={(value) => setNewBet({...newBet, tipo_meta: value})}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TIPOS_META.map(tipo => (
                    <SelectItem key={tipo.value} value={tipo.value}>
                      {tipo.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Valor de la Meta</Label>
              <Input
                type="number"
                placeholder="Ej: 100"
                value={newBet.meta_valor}
                onChange={(e) => setNewBet({...newBet, meta_valor: e.target.value})}
              />
            </div>

            <div>
              <Label>Puntos en Juego</Label>
              <Input
                type="number"
                placeholder="Ej: 50"
                value={newBet.apuesta_puntos}
                onChange={(e) => setNewBet({...newBet, apuesta_puntos: e.target.value})}
              />
            </div>

            <div>
              <Label>Fecha Límite</Label>
              <Input
                type="date"
                value={newBet.fecha_fin}
                onChange={(e) => setNewBet({...newBet, fecha_fin: e.target.value})}
                min={new Date().toISOString().split('T')[0]}
              />
            </div>

            <Button
              onClick={handleCreateBet}
              disabled={createBetMutation.isPending}
              className="w-full bg-gradient-to-r from-orange-500 to-red-500"
            >
              {createBetMutation.isPending ? "Creando..." : "Crear Apuesta"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Pending Bets to Accept */}
      {pendingBets.length > 0 && (
        <Card className="border-none shadow-lg">
          <CardHeader className="bg-gradient-to-r from-purple-500 to-pink-600 text-white">
            <CardTitle>Apuestas Abiertas</CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            {pendingBets.map((bet, index) => {
              const tipoMeta = TIPOS_META.find(t => t.value === bet.tipo_meta);
              return (
                <motion.div
                  key={bet.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="p-4 border-2 border-purple-200 rounded-xl bg-purple-50"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h4 className="font-bold text-gray-900">{bet.desafio}</h4>
                      <p className="text-sm text-gray-600">Por: {bet.creador_nombre}</p>
                    </div>
                    <Badge className="bg-orange-500 text-white">
                      {bet.apuesta_puntos} pts
                    </Badge>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                    <span>🎯 Meta: {bet.meta_valor} {tipoMeta?.unit}</span>
                    <span>⏰ Hasta: {new Date(bet.fecha_fin).toLocaleDateString('es-MX')}</span>
                  </div>
                  <Button
                    onClick={() => acceptBetMutation.mutate(bet)}
                    disabled={acceptBetMutation.isPending}
                    className="w-full bg-gradient-to-r from-emerald-500 to-teal-600"
                  >
                    Aceptar Reto
                  </Button>
                </motion.div>
              );
            })}
          </CardContent>
        </Card>
      )}

      {/* Active Bets */}
      <Card className="border-none shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Swords className="w-5 h-5 text-orange-500" />
            Mis Apuestas Activas
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          {myActiveBets.length === 0 ? (
            <div className="text-center text-gray-400 py-8">
              <Target className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <p>No tienes apuestas activas</p>
              <p className="text-sm mt-2">¡Crea una o acepta un reto!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {myActiveBets.map((bet, index) => {
                const tipoMeta = TIPOS_META.find(t => t.value === bet.tipo_meta);
                const isCreator = bet.creador_email === user.email;
                const opponent = isCreator ? bet.retador_nombre : bet.creador_nombre;
                
                return (
                  <motion.div
                    key={bet.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="p-6 border-2 border-orange-200 rounded-xl bg-gradient-to-r from-orange-50 to-red-50"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h4 className="font-bold text-lg text-gray-900">{bet.desafio}</h4>
                        <p className="text-sm text-gray-600">vs {opponent}</p>
                      </div>
                      <Badge className="bg-orange-500 text-white text-lg px-4 py-2">
                        {bet.apuesta_puntos} pts
                      </Badge>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div className="text-center p-4 bg-white rounded-lg">
                        <p className="text-xs text-gray-500 mb-1">Tú</p>
                        <p className="text-2xl font-bold text-emerald-600">
                          {isCreator ? bet.progreso_creador : bet.progreso_retador}
                        </p>
                        <p className="text-xs text-gray-500">{tipoMeta?.unit}</p>
                      </div>
                      <div className="text-center p-4 bg-white rounded-lg">
                        <p className="text-xs text-gray-500 mb-1">{opponent}</p>
                        <p className="text-2xl font-bold text-red-600">
                          {isCreator ? bet.progreso_retador : bet.progreso_creador}
                        </p>
                        <p className="text-xs text-gray-500">{tipoMeta?.unit}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">
                        🎯 Meta: {bet.meta_valor} {tipoMeta?.unit}
                      </span>
                      <span className="text-gray-600">
                        ⏰ {new Date(bet.fecha_fin).toLocaleDateString('es-MX')}
                      </span>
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