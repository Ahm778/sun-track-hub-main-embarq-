// src/components/ControlPanel.tsx - VERSION CORRIGÉE
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { RotateCw, Settings, Sun, Cpu, Satellite, Sparkles, Target, Gauge, Cog } from "lucide-react";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { useDirectServoCommand } from "@/hooks/useSolarData";

interface ControlPanelProps {
  onHorizontalChange: (value: number) => void;
  onVerticalChange: (value: number) => void;
  onModeToggle: (isAuto: boolean) => void;
  onReset: () => void;
  isAutoMode: boolean;
  currentHorizontal: number;
  currentVertical: number;
  temperature?: number;
  humidity?: number;
  ldrData?: {
    north?: number;
    south?: number;
    east?: number;
    west?: number;
  };
}

const ControlPanel = ({
  onHorizontalChange,
  onVerticalChange,
  onModeToggle,
  onReset,
  isAutoMode,
  currentHorizontal,
  currentVertical,
  temperature,
  humidity,
  ldrData
}: ControlPanelProps) => {
  const [roll, setRoll] = useState(currentHorizontal);
  const [pitch, setPitch] = useState(currentVertical);
  const [isHovered, setIsHovered] = useState(false);
  const [particles, setParticles] = useState<Array<{x: number, y: number, size: number, delay: number}>>([]);
  const { toast } = useToast();
  const { mutate: sendDirectCommand, isPending: isSendingCommand } = useDirectServoCommand();

  // Initialize particles
  useEffect(() => {
    const newParticles = Array.from({ length: 12 }, (_, i) => ({
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 2 + 1,
      delay: Math.random() * 5
    }));
    setParticles(newParticles);
  }, []);

  useEffect(() => {
    setRoll(currentHorizontal);
    setPitch(currentVertical);
  }, [currentHorizontal, currentVertical]);

  const handleRollChange = (value: number[]) => {
    const newValue = value[0];
    setRoll(newValue);
    onHorizontalChange(newValue);
  };

  const handlePitchChange = (value: number[]) => {
    const newValue = value[0];
    setPitch(newValue);
    onVerticalChange(newValue);
  };

  const handleReset = () => {
    setRoll(0);
    setPitch(0);
    onReset();
    
    // En mode manuel, envoyer la position reset
    if (!isAutoMode) {
      sendDirectCommand({ mode: 1, roll: 0, pitch: 0 });
    }
  };

  const handleModeToggle = (autoMode: boolean) => {
    onModeToggle(autoMode);
    
    if (autoMode) {
      // Mode Auto - activation tracking LDR
      sendDirectCommand({ mode: 0 });
      toast({
        title: "🤖 Mode Auto Activé",
        description: "Tracking automatique par capteurs LDR",
      });
    } else {
      // Mode Manuel - position actuelle
      sendDirectCommand({ 
        mode: 1, 
        roll: currentHorizontal || 0, 
        pitch: currentVertical || 0 
      });
      toast({
        title: "🎮 Mode Manuel Activé",
        description: "Contrôle manuel des servos",
      });
    }
  };

  const handleApplyManualPosition = () => {
    sendDirectCommand({ 
      mode: 1, 
      roll: roll, 
      pitch: pitch 
    });
    toast({
      title: "✅ Position Appliquée",
      description: `Roll: ${roll}°, Pitch: ${pitch}°`,
    });
  };

  const handlePresetPosition = (presetRoll: number, presetPitch: number, label: string) => {
    setRoll(presetRoll);
    setPitch(presetPitch);
    onHorizontalChange(presetRoll);
    onVerticalChange(presetPitch);
    sendDirectCommand({ 
      mode: 1, 
      roll: presetRoll, 
      pitch: presetPitch 
    });
    toast({
      title: `🎯 Position ${label}`,
      description: `Appliquée: Roll ${presetRoll}°, Pitch ${presetPitch}°`,
    });
  };

  // Calcul position optimale basée sur les LDR
  const calculateOptimalPosition = () => {
    if (!ldrData) return { optimalRoll: 0, optimalPitch: 0 };
    
    const { north = 0, south = 0, east = 0, west = 0 } = ldrData;
    
    // Éviter la division par zéro
    const totalHorizontal = east + west || 1;
    const totalVertical = north + south || 1;
    
    const horizontalDiff = (east - west) / totalHorizontal;
    const verticalDiff = (north - south) / totalVertical;
    
    return {
      optimalRoll: Math.round(horizontalDiff * 45), // Réduit l'amplitude pour plus de stabilité
      optimalPitch: Math.round(verticalDiff * 45)
    };
  };

  const optimalPosition = calculateOptimalPosition();

  return (
    <Card 
      className="p-8 bg-gradient-to-br from-white/95 via-sky-50/40 to-indigo-50/30 border-2 border-slate-200/70 shadow-2xl hover:shadow-3xl transition-all duration-700 h-full flex flex-col relative overflow-hidden group"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Enhanced Particle System */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {particles.map((particle, i) => (
          <div
            key={i}
            className="absolute rounded-full bg-gradient-to-r from-sky-400/15 to-indigo-400/15 animate-float"
            style={{
              width: `${particle.size}px`,
              height: `${particle.size}px`,
              left: `${particle.x}%`,
              top: `${particle.y}%`,
              animationDelay: `${particle.delay}s`,
              animationDuration: `${8 + particle.delay * 2}s`,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 flex flex-col h-full">
        {/* Header Section */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-br from-sky-500 to-indigo-500 rounded-3xl blur-lg group-hover:blur-xl transition-all duration-500 opacity-50" />
              <div className="relative p-3 rounded-3xl bg-gradient-to-br from-sky-500 via-blue-500 to-indigo-500 shadow-xl group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 border-2 border-white/20">
                <Settings className="w-7 h-7 text-white drop-shadow-md" />
              </div>
            </div>
            <div>
              <h3 className="text-3xl font-black bg-gradient-to-r from-slate-800 via-blue-900 to-slate-800 bg-clip-text text-transparent">
                Centre de Contrôle
              </h3>
              <p className="text-sm text-slate-600 mt-1 font-medium">Contrôle Servo + Tracking LDR</p>
            </div>
          </div>
          
          {/* Enhanced Status Indicator */}
          <div className={`flex items-center gap-3 px-4 py-2.5 rounded-2xl backdrop-blur-sm border transition-all duration-500 shadow-sm ${
            isAutoMode 
              ? 'bg-emerald-50/80 border-emerald-200 text-emerald-800 shadow-emerald-100' 
              : 'bg-sky-50/80 border-sky-200 text-sky-800 shadow-sky-100'
          }`}>
            <div className={`w-3 h-3 rounded-full animate-pulse ${
              isAutoMode ? 'bg-emerald-500 shadow-sm' : 'bg-sky-500 shadow-sm'
            }`} />
            <span className="text-sm font-semibold tracking-wide">
              {isAutoMode ? 'AUTO (LDR)' : 'MANUEL'}
            </span>
          </div>
        </div>

        {/* Enhanced Mode Toggle Section */}
        <div className="mb-8">
          <div className="bg-white/90 backdrop-blur-xl rounded-2xl p-6 border-2 border-slate-200/70 hover:border-sky-300/60 transition-all duration-500 group-hover:shadow-lg shadow-md">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-2xl transition-all duration-500 shadow-lg ${
                  isAutoMode 
                    ? 'bg-gradient-to-br from-emerald-500 to-green-500' 
                    : 'bg-gradient-to-br from-sky-500 to-blue-500'
                }`}>
                  {isAutoMode ? (
                    <Sun className="w-6 h-6 text-white drop-shadow-sm" />
                  ) : (
                    <Satellite className="w-6 h-6 text-white drop-shadow-sm" />
                  )}
                </div>
                <div>
                  <Label htmlFor="auto-mode" className="text-lg font-bold text-slate-800 cursor-pointer hover:text-slate-900 transition-colors">
                    Mode Automatique LDR
                  </Label>
                  <p className="text-sm text-slate-600 mt-1 font-medium">
                    {isAutoMode ? 'Tracking solaire automatique' : 'Contrôle manuel des servos'}
                  </p>
                </div>
              </div>
              <Switch
                id="auto-mode"
                checked={isAutoMode}
                onCheckedChange={handleModeToggle}
                disabled={isSendingCommand}
                className="data-[state=checked]:bg-emerald-500 data-[state=unchecked]:bg-sky-500 scale-125 shadow-sm"
              />
            </div>
          </div>
        </div>

        {/* Mode Auto - Display LDR Data */}
        {isAutoMode && (
          <div className="mb-6 space-y-4">
            <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl p-4">
              <h4 className="font-bold text-emerald-800 mb-3 flex items-center gap-2">
                <Sun className="w-4 h-4" />
                Tracking Solaire Actif
              </h4>
              
              {/* LDR Values */}
              {ldrData && (
                <div className="grid grid-cols-4 gap-2 mb-3">
                  <div className="text-center p-2 bg-white rounded-lg border border-emerald-200">
                    <div className="font-bold text-emerald-600 text-sm">Nord</div>
                    <div className="text-lg font-black text-emerald-700">{ldrData.north || 0}</div>
                  </div>
                  <div className="text-center p-2 bg-white rounded-lg border border-emerald-200">
                    <div className="font-bold text-emerald-600 text-sm">Sud</div>
                    <div className="text-lg font-black text-emerald-700">{ldrData.south || 0}</div>
                  </div>
                  <div className="text-center p-2 bg-white rounded-lg border border-emerald-200">
                    <div className="font-bold text-emerald-600 text-sm">Est</div>
                    <div className="text-lg font-black text-emerald-700">{ldrData.east || 0}</div>
                  </div>
                  <div className="text-center p-2 bg-white rounded-lg border border-emerald-200">
                    <div className="font-bold text-emerald-600 text-sm">Ouest</div>
                    <div className="text-lg font-black text-emerald-700">{ldrData.west || 0}</div>
                  </div>
                </div>
              )}
              
              {/* Optimal Position */}
              <div className="bg-white rounded-lg p-3 border border-emerald-300">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-emerald-700">Position optimale calculée:</span>
                  <div className="flex gap-4">
                    <span className="font-mono font-black text-emerald-800">
                      Roll: {optimalPosition.optimalRoll}°
                    </span>
                    <span className="font-mono font-black text-emerald-800">
                      Pitch: {optimalPosition.optimalPitch}°
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Manual Controls */}
        {!isAutoMode && (
          <div className="space-y-8 flex-1">
            {/* Roll Control */}
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-gradient-to-br from-sky-500 to-blue-500 shadow-lg">
                    <Target className="w-5 h-5 text-white drop-shadow-sm" />
                  </div>
                  <div>
                    <Label className="text-lg font-bold text-slate-800">Roll (Rotation)</Label>
                    <p className="text-sm text-slate-600 font-medium">Rotation horizontale</p>
                  </div>
                </div>
                <div className="bg-white/90 backdrop-blur-sm rounded-xl px-4 py-2.5 border-2 border-sky-200 shadow-sm">
                  <span className="text-2xl font-black bg-gradient-to-r from-sky-600 to-blue-600 bg-clip-text text-transparent">
                    {roll}°
                  </span>
                </div>
              </div>
              
              <div className="space-y-4">
                <Slider
                  value={[roll]}
                  onValueChange={handleRollChange}
                  min={-90}
                  max={90}
                  step={1}
                  disabled={isSendingCommand}
                  className="w-full transition-all duration-300 hover:scale-105"
                />
                <div className="flex justify-between text-sm font-semibold text-slate-600 px-2">
                  <span className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-indigo-500 shadow-sm" />
                    -90°
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-slate-500 shadow-sm" />
                    0° Droit
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-sky-500 shadow-sm" />
                    90°
                  </span>
                </div>
              </div>
            </div>

            {/* Pitch Control */}
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-gradient-to-br from-emerald-500 to-green-500 shadow-lg">
                    <Gauge className="w-5 h-5 text-white drop-shadow-sm" />
                  </div>
                  <div>
                    <Label className="text-lg font-bold text-slate-800">Pitch (Inclinaison)</Label>
                    <p className="text-sm text-slate-600 font-medium">Inclinaison verticale</p>
                  </div>
                </div>
                <div className="bg-white/90 backdrop-blur-sm rounded-xl px-4 py-2.5 border-2 border-emerald-200 shadow-sm">
                  <span className="text-2xl font-black bg-gradient-to-r from-emerald-600 to-green-600 bg-clip-text text-transparent">
                    {pitch}°
                  </span>
                </div>
              </div>
              
              <div className="space-y-4">
                <Slider
                  value={[pitch]}
                  onValueChange={handlePitchChange}
                  min={-90}
                  max={90}
                  step={1}
                  disabled={isSendingCommand}
                  className="w-full transition-all duration-300 hover:scale-105"
                />
                <div className="flex justify-between text-sm font-semibold text-slate-600 px-2">
                  <span className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-slate-500 shadow-sm" />
                    -90°
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-sm" />
                    0° Plat
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-green-500 shadow-sm" />
                    90°
                  </span>
                </div>
              </div>
            </div>

            {/* Apply Button */}
            <Button
              onClick={handleApplyManualPosition}
              disabled={isSendingCommand}
              className="w-full bg-gradient-to-r from-sky-500 to-blue-500 hover:from-sky-600 hover:to-blue-600 text-white shadow-lg hover:shadow-xl transition-all duration-300 py-6 text-lg font-bold"
            >
              <Cog className="w-5 h-5 mr-2" />
              {isSendingCommand ? 'Envoi en cours...' : 'Appliquer la Position'}
            </Button>

            {/* Quick Presets */}
            <div className="space-y-4">
              <Label className="text-lg font-bold text-slate-800">Positions Prédéfinies</Label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { pitch: 0, roll: 0, label: 'Neutre', icon: '🎯', color: 'from-sky-500 to-blue-500' },
                  { pitch: 45, roll: 0, label: 'Optimal', icon: '⭐', color: 'from-amber-500 to-orange-500' },
                  { pitch: 0, roll: 45, label: 'Incliné', icon: '📐', color: 'from-emerald-500 to-green-500' }
                ].map((preset) => (
                  <Button
                    key={preset.label}
                    variant="outline"
                    disabled={isSendingCommand}
                    className={`h-12 border-2 border-slate-200/60 hover:border-sky-300/80 hover:scale-105 transition-all duration-300 shadow-sm hover:shadow-md bg-gradient-to-br ${preset.color}/5 hover:${preset.color}/10`}
                    onClick={() => handlePresetPosition(preset.roll, preset.pitch, preset.label)}
                  >
                    <span className="text-lg mr-2">{preset.icon}</span>
                    <span className="font-semibold text-slate-700">{preset.label}</span>
                  </Button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Reset Button */}
        <div className="mt-6 pt-6 border-t border-slate-200/50">
          <Button
            onClick={handleReset}
            variant="outline"
            disabled={isSendingCommand}
            className="w-full h-14 relative group/btn overflow-hidden border-2 border-amber-400/50 hover:border-amber-500/70 transition-all duration-500 hover:scale-105 shadow-sm hover:shadow-md"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-amber-500/8 to-orange-500/4 opacity-0 group-hover/btn:opacity-100 transition-opacity duration-500" />
            <div className="relative z-10 flex items-center justify-center gap-3">
              <RotateCw className="w-6 h-6 text-amber-600 group-hover/btn:rotate-180 transition-transform duration-700" />
              <span className="text-lg font-bold bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">
                Réinitialiser Position
              </span>
            </div>
          </Button>
        </div>

        {/* Footer Status */}
        <div className="mt-6 pt-4 border-t border-slate-200/50">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${isSendingCommand ? 'bg-yellow-500 animate-pulse' : 'bg-green-500'}`} />
              <span className="text-slate-600">
                {isSendingCommand ? 'Envoi commande...' : (isAutoMode ? 'Mode Auto LDR' : 'Mode Manuel')}
              </span>
            </div>
            <div className="text-slate-500 font-mono">
              R:{roll}° P:{pitch}°
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default ControlPanel;