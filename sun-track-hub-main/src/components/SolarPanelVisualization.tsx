// src/components/SolarPanelVisualization.tsx - VERSION COMPLÈTE CORRIGÉE
import { Card } from "@/components/ui/card";
import { Sun, Target, Gauge, Compass, Navigation, Sparkles } from "lucide-react";
import { useEffect, useState, useRef } from "react";

interface SolarPanelVisualizationProps {
  pitch: number;
  roll: number;
  luminosity: {
    north: number;
    south: number;
    east: number;
    west: number;
  };
  isLoading?: boolean;
  temperature?: number | null;
  humidity?: number | null;
  powerOutput?: number | null;
  efficiency?: number | null;
}

// Helper function to safely format numbers
const safeToFixed = (value: number | null | undefined, decimals: number = 1): string => {
  if (value === null || value === undefined) return 'N/A';
  return value.toFixed(decimals);
};

const safeNumber = (value: number | null | undefined, defaultValue: number = 0): number => {
  return value === null || value === undefined ? defaultValue : value;
};

const SolarPanelVisualization = ({ 
  pitch, 
  roll, 
  luminosity,
  isLoading = false,
  temperature,
  humidity,
  powerOutput,
  efficiency
}: SolarPanelVisualizationProps) => {
  const [rotation, setRotation] = useState({ 
    pitch: safeNumber(pitch), 
    roll: safeNumber(roll) 
  });
  const [mounted, setMounted] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const [particles, setParticles] = useState<Array<{x: number, y: number, size: number, speed: number, delay: number}>>([]);
  const lastUpdateRef = useRef<number>(0);

  // CORRECTION : Initialiser mounted
  useEffect(() => {
    setMounted(true);
    console.log('✅ SolarPanelVisualization monté');
  }, []);

  // Initialize particles
  useEffect(() => {
    const newParticles = Array.from({ length: 25 }, (_, i) => ({
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 3 + 1,
      speed: Math.random() * 2 + 1,
      delay: Math.random() * 5
    }));
    setParticles(newParticles);
  }, []);

  // ANIMATION FLUIDE CORRIGÉE - PLUS RAPIDE
  useEffect(() => {
    if (!mounted) return;
    
    const now = Date.now();
    // Limiter les mises à jour à 60fps max
    if (now - lastUpdateRef.current < 16) return;
    lastUpdateRef.current = now;
    
    const targetPitch = safeNumber(pitch);
    const targetRoll = safeNumber(roll);
    
    const animate = () => {
      setRotation(prev => {
        // ANIMATION PLUS RAPIDE (0.7 au lieu de 0.3)
        const newPitch = prev.pitch + (targetPitch - prev.pitch) * 0.7;
        const newRoll = prev.roll + (targetRoll - prev.roll) * 0.7;
        
        // SEUIL PLUS FAIBLE pour réactivité
        if (Math.abs(newPitch - targetPitch) < 0.01 && Math.abs(newRoll - targetRoll) < 0.01) {
          return { pitch: targetPitch, roll: targetRoll };
        }
        
        return { pitch: newPitch, roll: newRoll };
      });
    };

    const animationFrame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrame);
  }, [pitch, roll, mounted]);

  // MISE À JOUR DIRECTE si changement important
  useEffect(() => {
    if (mounted) {
      const currentPitch = safeNumber(pitch);
      const currentRoll = safeNumber(roll);
      
      // Si changement important (> 2°), mise à jour immédiate
      if (Math.abs(currentPitch - rotation.pitch) > 2 || Math.abs(currentRoll - rotation.roll) > 2) {
        console.log('🚀 Mise à jour immédiate panneau 3D:', {
          ancien: { pitch: rotation.pitch.toFixed(1), roll: rotation.roll.toFixed(1) },
          nouveau: { pitch: currentPitch.toFixed(1), roll: currentRoll.toFixed(1) },
          différence: { 
            pitch: Math.abs(currentPitch - rotation.pitch).toFixed(1),
            roll: Math.abs(currentRoll - rotation.roll).toFixed(1)
          }
        });
        setRotation({ 
          pitch: currentPitch, 
          roll: currentRoll 
        });
      }
    }
  }, [pitch, roll, mounted]);

  // Calculer l'intensité solaire basée sur les LDR réels
  const safeLuminosity = {
    north: safeNumber(luminosity?.north),
    south: safeNumber(luminosity?.south),
    east: safeNumber(luminosity?.east),
    west: safeNumber(luminosity?.west)
  };

  const avgLuminosity = (safeLuminosity.north + safeLuminosity.south + safeLuminosity.east + safeLuminosity.west) / 4;
  const sunIntensity = Math.min(100, (avgLuminosity / 1200) * 100);
  
  const intensityColor = sunIntensity > 85 ? "from-amber-500 via-orange-500 to-red-500" :
                        sunIntensity > 70 ? "from-amber-400 via-orange-400 to-amber-600" :
                        sunIntensity > 50 ? "from-yellow-400 via-amber-400 to-orange-400" :
                        sunIntensity > 30 ? "from-yellow-300 via-amber-300 to-yellow-500" :
                        "from-yellow-200 via-amber-200 to-yellow-400";

  const glowIntensity = sunIntensity / 100;

  // CORRECTION : Afficher le loading seulement si isLoading est true OU si pas encore monté
  if (isLoading || !mounted) {
    return (
      <Card className="p-8 bg-gradient-to-br from-slate-50 via-blue-50/40 to-purple-50/30 border-2 border-slate-200/50 shadow-2xl animate-pulse">
        <div className="h-96 flex items-center justify-center">
          <div className="flex items-center gap-3">
            <Sun className="w-8 h-8 text-amber-400 animate-spin" />
            <div className="text-slate-500 font-semibold">
              {isLoading ? "Chargement des données ESP32..." : "Initialisation de la visualisation 3D..."}
            </div>
          </div>
        </div>
      </Card>
    );
  }

  // Debug des données reçues
  console.log('🎯 SolarPanelVisualization - Données reçues:', {
    pitch,
    roll,
    luminosity: safeLuminosity,
    rotation,
    mounted
  });

  return (
    <Card 
      ref={containerRef}
      className="p-8 bg-gradient-to-br from-white via-blue-50/50 to-purple-50/30 border-2 border-slate-200/60 shadow-3xl hover:shadow-4xl transition-all duration-700 group relative overflow-hidden cursor-default"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Advanced Particle System */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {particles.map((particle, i) => (
          <div
            key={i}
            className="absolute rounded-full bg-gradient-to-r from-amber-400/40 to-orange-400/30"
            style={{
              width: `${particle.size}px`,
              height: `${particle.size}px`,
              left: `${particle.x}%`,
              top: `${particle.y}%`,
              animation: `float ${particle.speed * 10}s ease-in-out infinite`,
              animationDelay: `${particle.delay}s`,
              opacity: glowIntensity * 0.6,
              filter: 'blur(1px)'
            }}
          />
        ))}
      </div>

      {/* Enhanced Animated Background */}
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <div className={`absolute top-1/4 left-1/4 w-96 h-96 bg-gradient-to-br ${intensityColor} rounded-full blur-3xl animate-pulse`} 
             style={{ animationDuration: '8s' }} />
        <div className="absolute bottom-1/3 right-1/4 w-80 h-80 bg-blue-500/30 rounded-full blur-3xl animate-pulse" 
             style={{ animationDuration: '12s', animationDelay: '2s' }} />
      </div>

      <div className="relative z-10">
        {/* Premium Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="relative group">
              <div className={`absolute inset-0 bg-gradient-to-br ${intensityColor} rounded-3xl blur-xl group-hover:blur-2xl transition-all duration-700 opacity-70`} />
              <div className={`relative p-4 rounded-3xl bg-gradient-to-br ${intensityColor} shadow-2xl group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 border-2 border-white/20`}>
                <Sun className="w-8 h-8 text-white drop-shadow-2xl" />
                <div className="absolute -top-1 -right-1">
                  <Sparkles className="w-4 h-4 text-yellow-300 animate-ping" />
                </div>
              </div>
            </div>
            <div>
              <h3 className="text-3xl font-black bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 bg-clip-text text-transparent drop-shadow-sm">
                Vision Solaire 3D - Données Réelles
              </h3>
              <p className="text-sm text-slate-600 mt-2 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Données ESP32 - ADXL345 & LDR en temps réel
              </p>
            </div>
          </div>
          
          {/* Enhanced Intensity Indicator */}
          <div className="relative group">
            <div className={`absolute inset-0 bg-gradient-to-br ${intensityColor} rounded-2xl blur-lg opacity-50 group-hover:opacity-70 transition-all duration-500`} />
            <div className="relative bg-white/90 backdrop-blur-xl rounded-2xl p-4 border-2 border-amber-500/30 shadow-2xl group-hover:border-amber-500/60 group-hover:scale-105 transition-all duration-500">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Sun className="w-6 h-6 text-amber-500 animate-spin" style={{ animationDuration: '3s' }} />
                  <div className="absolute inset-0 animate-ping">
                    <Sun className="w-6 h-6 text-amber-400/60" />
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-black bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">
                    {safeToFixed(sunIntensity, 0)}%
                  </p>
                  <p className="text-xs text-slate-500 font-semibold">INTENSITÉ SOLAIRE RÉELLE</p>
                </div>
              </div>
              <div className="w-full h-1.5 bg-slate-200 rounded-full mt-2 overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all duration-1000 ease-out shadow-lg"
                  style={{ width: `${sunIntensity}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Immersive 3D Visualization Container */}
        <div className="flex items-center justify-center py-16 relative" style={{ perspective: "1600px" }}>
          
          {/* Cosmic Energy Field */}
          <div className="absolute inset-0 pointer-events-none">
            {[...Array(16)].map((_, i) => (
              <div
                key={i}
                className="absolute top-1/2 left-1/2 w-0.5 bg-gradient-to-b from-amber-300/50 to-transparent rounded-full"
                style={{
                  height: `${100 + sunIntensity * 2}px`,
                  transform: `
                    translate(-50%, -50%) 
                    rotate(${i * 22.5}deg) 
                    translateY(-${60 + sunIntensity}px)
                    scale(${1 + glowIntensity * 0.5})
                  `,
                  opacity: glowIntensity * 0.6,
                  animation: `energy-pulse ${4 + i * 0.15}s ease-in-out infinite`,
                  filter: `blur(${glowIntensity * 3}px) drop-shadow(0 0 ${sunIntensity * 0.2}px rgba(245, 158, 11, 0.5))`,
                }}
              />
            ))}
          </div>

          {/* Main Solar Panel Assembly */}
          <div
            className="relative w-96 h-56 transition-all duration-500 ease-out cursor-grab active:cursor-grabbing transform-gpu"
            style={{
              transform: `
                rotateX(${rotation.pitch}deg) 
                rotateZ(${-rotation.roll}deg)
                scale(${isHovered ? 1.05 : 1})
              `,
              transformStyle: "preserve-3d",
              filter: `
                drop-shadow(0 0 ${sunIntensity * 0.4}px rgba(245, 158, 11, ${glowIntensity * 0.4}))
                drop-shadow(0 0 ${sunIntensity * 0.8}px rgba(251, 191, 36, ${glowIntensity * 0.3}))
              `,
            }}
          >
            
            {/* Advanced Solar Panel Structure */}
            <div className="absolute inset-0 rounded-3xl overflow-hidden" style={{ transformStyle: "preserve-3d" }}>
              
              {/* Panel Base with Metallic Finish */}
              <div 
                className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-3xl border-4 border-amber-500/50 shadow-2xl"
                style={{
                  boxShadow: `
                    inset 0 0 ${sunIntensity * 3}px rgba(245, 158, 11, ${glowIntensity * 0.5}),
                    inset 0 0 ${sunIntensity * 6}px rgba(251, 191, 36, ${glowIntensity * 0.3}),
                    0 25px 50px rgba(0,0,0,0.4),
                    0 0 100px rgba(245, 158, 11, 0.1)
                  `,
                }}
              >
                
                {/* Photovoltaic Cell Matrix */}
                <div className="grid grid-cols-4 gap-4 p-8 h-full">
                  {[...Array(8)].map((_, i) => (
                    <div
                      key={i}
                      className="bg-gradient-to-br from-amber-500/25 via-orange-500/20 to-yellow-500/15 rounded-2xl border-2 border-amber-500/40 relative overflow-hidden transition-all duration-700 group/cell hover:border-amber-500/80 hover:scale-105"
                      style={{
                        boxShadow: `
                          inset 0 0 ${sunIntensity * 1.5}px rgba(245, 158, 11, ${glowIntensity * 0.4}),
                          0 0 ${sunIntensity}px rgba(251, 191, 36, ${glowIntensity * 0.3}),
                          0 4px 12px rgba(0,0,0,0.3)
                        `,
                        animation: `cell-glow ${3 + i * 0.1}s ease-in-out infinite`,
                      }}
                    >
                      
                      {/* Dynamic Energy Flow */}
                      <div 
                        className="absolute inset-0 bg-gradient-to-br from-white/40 via-transparent to-transparent opacity-0 group-hover/cell:opacity-100 transition-opacity duration-500"
                        style={{ opacity: glowIntensity * 0.4 }}
                      />
                      
                      {/* Micro Cell Pattern */}
                      <div className="absolute inset-2 grid grid-cols-3 gap-1 opacity-30">
                        {[...Array(9)].map((_, j) => (
                          <div 
                            key={j} 
                            className="bg-amber-400/40 rounded-sm transition-all duration-300 hover:bg-amber-300/60"
                            style={{
                              animation: `micro-pulse ${2 + j * 0.2}s ease-in-out infinite`,
                              animationDelay: `${j * 0.1}s`
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                
                {/* Premium Frame with Bevel */}
                <div className="absolute inset-0 rounded-3xl border-2 border-amber-400/30 pointer-events-none" />
                <div className="absolute inset-2 rounded-2xl border border-white/10 pointer-events-none" />
              </div>
            </div>

            {/* Dynamic 3D Shadow with Perspective */}
            <div
              className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-80 h-6 rounded-full blur-2xl transition-all duration-500"
              style={{
                background: `radial-gradient(ellipse, rgba(15, 23, 42, 0.6) 0%, transparent 80%)`,
                transform: `
                  translateX(-50%) 
                  scale(${1 - Math.abs(rotation.pitch) / 200}) 
                  rotateX(75deg)
                  perspective(1000px)
                `,
                opacity: 0.8 - Math.abs(rotation.pitch) / 200,
                filter: 'blur(12px)',
              }}
            />
          </div>

          {/* Navigation Indicators */}
          <div className="absolute -top-6 left-1/2 -translate-x-1/2 flex gap-12 text-sm text-slate-600 font-semibold">
            <div className="flex items-center gap-2 bg-white/80 backdrop-blur-sm px-3 py-1 rounded-full border border-slate-200/60">
              <Compass className="w-4 h-4 text-blue-500" />
              <span>Pitch ADXL: {safeToFixed(rotation.pitch)}°</span>
            </div>
            <div className="flex items-center gap-2 bg-white/80 backdrop-blur-sm px-3 py-1 rounded-full border border-slate-200/60">
              <Navigation className="w-4 h-4 text-emerald-500" />
              <span>Roll ADXL: {safeToFixed(rotation.roll)}°</span>
            </div>
          </div>
        </div>

        {/* Premium Data Dashboard */}
        <div className="grid grid-cols-2 gap-8 mt-16">
          
          {/* Pitch Control Card */}
          <div className="relative group">
            <div className={`absolute inset-0 bg-gradient-to-br ${intensityColor} rounded-3xl blur-2xl group-hover:blur-3xl transition-all duration-700 opacity-30`} />
            <div className="relative bg-white/90 backdrop-blur-xl rounded-3xl p-8 border-2 border-slate-200/70 hover:border-blue-500/50 transition-all duration-500 group-hover:scale-105 group-hover:shadow-2xl">
              <div className="flex items-center gap-4 mb-4">
                <div className="p-3 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <Target className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-lg font-bold text-slate-800">Pitch ADXL345</p>
                  <p className="text-sm text-slate-500">Axe Y - Données Réelles</p>
                </div>
              </div>
              <p className="text-5xl font-black bg-gradient-to-r from-blue-600 via-cyan-600 to-blue-700 bg-clip-text text-transparent mb-4">
                {safeToFixed(rotation.pitch)}°
              </p>
              <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden shadow-inner">
                <div 
                  className="h-full bg-gradient-to-r from-blue-500 via-cyan-500 to-blue-600 transition-all duration-500 ease-out shadow-lg"
                  style={{ width: `${((rotation.pitch + 90) / 180) * 100}%` }}
                />
              </div>
              <div className="flex justify-between text-xs text-slate-500 mt-2 font-medium">
                <span>-90°</span>
                <span>0° Plat</span>
                <span>90°</span>
              </div>
            </div>
          </div>

          {/* Roll Control Card */}
          <div className="relative group">
            <div className={`absolute inset-0 bg-gradient-to-br ${intensityColor} rounded-3xl blur-2xl group-hover:blur-3xl transition-all duration-700 opacity-30`} />
            <div className="relative bg-white/90 backdrop-blur-xl rounded-3xl p-8 border-2 border-slate-200/70 hover:border-emerald-500/50 transition-all duration-500 group-hover:scale-105 group-hover:shadow-2xl">
              <div className="flex items-center gap-4 mb-4">
                <div className="p-3 rounded-2xl bg-gradient-to-br from-emerald-500 to-green-500 shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <Gauge className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-lg font-bold text-slate-800">Roll ADXL345</p>
                  <p className="text-sm text-slate-500">Axe X - Données Réelles</p>
                </div>
              </div>
              <p className="text-5xl font-black bg-gradient-to-r from-emerald-600 via-green-600 to-emerald-700 bg-clip-text text-transparent mb-4">
                {safeToFixed(rotation.roll)}°
              </p>
              <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden shadow-inner">
                <div 
                  className="h-full bg-gradient-to-r from-emerald-500 via-green-500 to-emerald-600 transition-all duration-500 ease-out shadow-lg"
                  style={{ width: `${((rotation.roll + 90) / 180) * 100}%` }}
                />
              </div>
              <div className="flex justify-between text-xs text-slate-500 mt-2 font-medium">
                <span>-90°</span>
                <span>0° Droit</span>
                <span>90°</span>
              </div>
            </div>
          </div>
        </div>

        {/* Advanced Sensor Grid - DONNÉES RÉELLES ESP32 */}
        <div className="grid grid-cols-4 gap-6 mt-12">
          {[
            { 
              label: "LDR Nord", 
              value: safeLuminosity.north, 
              icon: "⬆️", 
              color: "from-blue-500 to-cyan-500", 
              direction: "Nord",
              maxValue: 1200
            },
            { 
              label: "LDR Sud", 
              value: safeLuminosity.south, 
              icon: "⬇️", 
              color: "from-purple-500 to-pink-500", 
              direction: "Sud",
              maxValue: 1200
            },
            { 
              label: "LDR Est", 
              value: safeLuminosity.east, 
              icon: "➡️", 
              color: "from-amber-500 to-orange-500", 
              direction: "Est",
              maxValue: 1200
            },
            { 
              label: "LDR Ouest", 
              value: safeLuminosity.west, 
              icon: "⬅️", 
              color: "from-slate-500 to-slate-700", 
              direction: "Ouest",
              maxValue: 1200
            },
          ].map(({ label, value, icon, color, direction, maxValue }, index) => (
            <div key={label} className="relative group">
              <div className={`absolute inset-0 bg-gradient-to-br ${color} rounded-2xl blur-xl group-hover:blur-2xl transition-all duration-500 opacity-30`} />
              <div className="relative bg-white/90 backdrop-blur-lg rounded-2xl p-6 border-2 border-slate-200/60 hover:border-slate-300/80 transition-all duration-500 group-hover:scale-105 group-hover:shadow-xl">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-2xl">{icon}</span>
                  <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2 py-1 rounded-full">
                    {direction}
                  </span>
                </div>
                <p className="text-3xl font-black bg-gradient-to-br from-slate-800 to-slate-600 bg-clip-text text-transparent">
                  {value.toLocaleString()} lux
                </p>
                <p className="text-sm text-slate-500 mb-3">{label}</p>
                <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden shadow-inner">
                  <div 
                    className="h-full bg-gradient-to-r transition-all duration-500 ease-out shadow-lg"
                    style={{ 
                      width: `${Math.min(100, (value / maxValue) * 100)}%`,
                    }}
                  >
                    <div className={`w-full h-full bg-gradient-to-r ${color} rounded-full`} />
                  </div>
                </div>
                <div className="flex justify-between text-xs text-slate-500 mt-2">
                  <span>0 lux</span>
                  <span className="font-semibold">{Math.round((value / maxValue) * 100)}%</span>
                  <span>{maxValue} lux</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Additional Real Data */}
        {(temperature !== undefined || humidity !== undefined || powerOutput !== undefined || efficiency !== undefined) && (
          <div className="grid grid-cols-4 gap-6 mt-6">
            {temperature !== undefined && (
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-br from-red-500 to-orange-500 rounded-2xl blur-xl group-hover:blur-2xl transition-all duration-500 opacity-30" />
                <div className="relative bg-white/90 backdrop-blur-lg rounded-2xl p-6 border-2 border-slate-200/60">
                  <p className="text-sm text-slate-500 mb-2">Température</p>
                  <p className="text-2xl font-black bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">
                    {safeToFixed(temperature)}°C
                  </p>
                </div>
              </div>
            )}
            
            {humidity !== undefined && (
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-br from-cyan-500 to-blue-500 rounded-2xl blur-xl group-hover:blur-2xl transition-all duration-500 opacity-30" />
                <div className="relative bg-white/90 backdrop-blur-lg rounded-2xl p-6 border-2 border-slate-200/60">
                  <p className="text-sm text-slate-500 mb-2">Humidité</p>
                  <p className="text-2xl font-black bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-transparent">
                    {safeToFixed(humidity)}%
                  </p>
                </div>
              </div>
            )}
            
            {powerOutput !== undefined && (
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-br from-green-500 to-emerald-500 rounded-2xl blur-xl group-hover:blur-2xl transition-all duration-500 opacity-30" />
                <div className="relative bg-white/90 backdrop-blur-lg rounded-2xl p-6 border-2 border-slate-200/60">
                  <p className="text-sm text-slate-500 mb-2">Puissance</p>
                  <p className="text-2xl font-black bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                    {safeToFixed(powerOutput)}W
                  </p>
                </div>
              </div>
            )}
            
            {efficiency !== undefined && (
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl blur-xl group-hover:blur-2xl transition-all duration-500 opacity-30" />
                <div className="relative bg-white/90 backdrop-blur-lg rounded-2xl p-6 border-2 border-slate-200/60">
                  <p className="text-sm text-slate-500 mb-2">Efficacité</p>
                  <p className="text-2xl font-black bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                    {efficiency !== null ? safeToFixed(efficiency * 100) : 'N/A'}%
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Enhanced CSS Animations */}
      <style>
        {`
          @keyframes energy-pulse {
            0%, 100% { opacity: 0.3; transform: translate(-50%, -50%) rotate(var(--rotation)) translateY(-${60 + sunIntensity}px) scale(1); }
            50% { opacity: 0.8; transform: translate(-50%, -50%) rotate(var(--rotation)) translateY(-${70 + sunIntensity}px) scale(1.1); }
          }
          @keyframes cell-glow {
            0%, 100% { box-shadow: inset 0 0 ${sunIntensity * 1.5}px rgba(245, 158, 11, ${glowIntensity * 0.4}), 0 0 ${sunIntensity}px rgba(251, 191, 36, ${glowIntensity * 0.3}), 0 4px 12px rgba(0,0,0,0.3); }
            50% { box-shadow: inset 0 0 ${sunIntensity * 2}px rgba(245, 158, 11, ${glowIntensity * 0.6}), 0 0 ${sunIntensity * 1.5}px rgba(251, 191, 36, ${glowIntensity * 0.5}), 0 6px 18px rgba(0,0,0,0.4); }
          }
          @keyframes micro-pulse {
            0%, 100% { opacity: 0.3; transform: scale(1); }
            50% { opacity: 0.7; transform: scale(1.1); }
          }
          @keyframes float {
            0%, 100% { transform: translateY(0px) rotate(0deg); opacity: 0.6; }
            33% { transform: translateY(-20px) rotate(120deg); opacity: 0.8; }
            66% { transform: translateY(10px) rotate(240deg); opacity: 0.4; }
          }
        `}
      </style>
    </Card>
  );
};

export default SolarPanelVisualization;