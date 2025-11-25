// src/pages/Index.tsx - VERSION CORRIGÉE
import { useState, useEffect } from "react";
import { Sun, Zap, Activity, Battery, Maximize2, Thermometer, Cog, Gauge } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { 
  useSolarData, 
  useLatestSolarData, 
  useDirectServoCommand, 
  useRealTimePosition, 
  convertAccelToDegreesAmplified, 
  detectMovement // IMPORT CORRIGÉ
} from "@/hooks/useSolarData";
import ConnectionStatus from "@/components/ConnectionStatus";
import StatsCard from "@/components/StatsCard";
import SolarPanelVisualization from "@/components/SolarPanelVisualization";
import ControlPanel from "@/components/ControlPanel";
import PerformanceChart from "@/components/PerformanceChart";
import Onboarding from "@/components/Onboarding";
import WeatherSimulation from "@/components/WeatherSimulation";
import EfficiencyAlert from "@/components/EfficiencyAlert";
import FullscreenVisualization from "@/components/FullscreenVisualization";
import { Button } from "@/components/ui/button";

const Index = () => {
  const { toast } = useToast();
  
  // CONNEXION AU BACKEND - DONNÉES RÉELLES TEMPS RÉEL
  const { data: solarData, isLoading: isSolarDataLoading, error } = useSolarData();
  const { data: latestData } = useLatestSolarData();
  const { mutate: sendDirectCommand, isPending: isSendingCommand } = useDirectServoCommand();
  const { pitch: realTimePitch, roll: realTimeRoll, rawData, debugInfo } = useRealTimePosition();
  
  const [isConnected, setIsConnected] = useState(true);
  const [isAutoMode, setIsAutoMode] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [showOnboarding, setShowOnboarding] = useState(() => {
    return !localStorage.getItem("solartracker-onboarding-completed");
  });
  const [weatherEfficiency, setWeatherEfficiency] = useState(1.0);
  const [showFullscreen, setShowFullscreen] = useState(false);

  // ÉTAT POUR LA VISUALISATION TEMPS RÉEL
  const [sensorData, setSensorData] = useState({
    pitch: realTimePitch,
    roll: realTimeRoll,
    luminosity: {
      north: latestData?.ldr_north || 0,
      south: latestData?.ldr_south || 0,
      east: latestData?.ldr_east || 0,
      west: latestData?.ldr_west || 0,
    },
  });

  // MISE À JOUR TEMPS RÉEL QUAND LES DONNÉES ARRIVENT - CORRIGÉE
  useEffect(() => {
    if (latestData) {
      // UTILISATION DE LA CONVERSION CORRECTE
      const { pitch: newPitch, roll: newRoll } = convertAccelToDegreesAmplified(
        latestData.accel_x, 
        latestData.accel_y, 
        latestData.accel_z
      );

      // MISE À JOUR IMMÉDIATE sans délai
      setSensorData(prev => ({
        ...prev,
        pitch: newPitch,
        roll: newRoll,
        luminosity: {
          north: latestData.ldr_north || 0,
          south: latestData.ldr_south || 0,
          east: latestData.ldr_east || 0,
          west: latestData.ldr_west || 0,
        },
      }));

      setIsAutoMode(latestData.servo_mode === 0);
      setLastUpdate(new Date());

      // Debug des mouvements avec formules correctes
      const movement = detectMovement(latestData.accel_x, latestData.accel_y, latestData.accel_z);
      
      if (movement.status === 'FORT') {
        console.log('🚀 MOUVEMENT FORT DÉTECTÉ:', {
          pitch: newPitch.toFixed(1),
          roll: newRoll.toFixed(1),
          accel_x: latestData.accel_x,
          accel_y: latestData.accel_y,
          magnitude: movement.magnitude.toFixed(3),
          formules: 'atan2(X/√(Y²+Z²)) • atan2(Y/√(X²+Z²))',
          timestamp: new Date().toLocaleTimeString()
        });
      } else if (movement.status === 'FAIBLE') {
        console.log('⚡ MOUVEMENT FAIBLE DÉTECTÉ:', {
          pitch: newPitch.toFixed(1),
          roll: newRoll.toFixed(1),
          magnitude: movement.magnitude.toFixed(3)
        });
      }
    }
  }, [latestData]);

  // STATISTIQUES BASÉES SUR LES DONNÉES RÉELLES
  const avgLuminosity = latestData?.irradiance || 0;
  const estimatedPower = latestData?.powerOutput || 0;
  const efficiency = latestData?.efficiency || 0;
  const temperature = latestData?.temperature;
  const humidity = latestData?.humidity;

  // DONNÉES POUR LE GRAPHIQUE
  const displayPerformanceData = solarData && solarData.length > 0 
    ? solarData.slice(-10).map((data, index) => ({
        time: `${index}s`,
        luminosity: data.irradiance || 0,
        energy: data.powerOutput || 0,
        efficiency: data.efficiency || 0,
        temperature: data.temperature || 0
      }))
    : [];

  // GESTIONNAIRES D'ÉVÉNEMENTS
  const handleHorizontalChange = (value: number) => {
    if (!isAutoMode) {
      sendDirectCommand({ 
        mode: 1, 
        roll: value, 
        pitch: Math.round(sensorData.pitch) 
      });
    }
  };

  const handleVerticalChange = (value: number) => {
    if (!isAutoMode) {
      sendDirectCommand({ 
        mode: 1, 
        roll: Math.round(sensorData.roll), 
        pitch: value 
      });
    }
  };

  const handleModeToggle = (isAuto: boolean) => {
    setIsAutoMode(isAuto);
    
    if (isAuto) {
      sendDirectCommand({ mode: 0 });
      toast({
        title: "🤖 Mode Auto Activé",
        description: "Tracking automatique par capteurs LDR",
      });
    } else {
      sendDirectCommand({ 
        mode: 1, 
        roll: Math.round(sensorData.roll), 
        pitch: Math.round(sensorData.pitch) 
      });
      toast({
        title: "🎮 Mode Manuel Activé",
        description: "Contrôle manuel des servos",
      });
    }
  };

  const handleReset = () => {
    sendDirectCommand({ mode: 1, roll: 0, pitch: 0 });
    toast({
      title: "🔄 Position Réinitialisée",
      description: "Retour à la position neutre",
    });
  };

  const handleWeatherChange = (condition: string, efficiency: number) => {
    setWeatherEfficiency(efficiency);
    
    const weatherEmojis: Record<string, string> = {
      sunny: "☀️",
      cloudy: "☁️",
      rainy: "🌧️",
      windy: "💨",
    };

    toast({
      title: `${weatherEmojis[condition] || "🌤️"} Conditions Météo`,
      description: `Efficacité: ${(efficiency * 100).toFixed(0)}%`,
    });
  };

  // COMPOSANT DE DÉBOGAGE TEMPS RÉEL AMÉLIORÉ
  const RealTimeDebugger = () => {
    if (!latestData) return null;
    
    const { pitch: normalPitch, roll: normalRoll } = convertAccelToDegreesAmplified(
      latestData.accel_x, 
      latestData.accel_y, 
      latestData.accel_z
    );
    
    const movement = detectMovement(latestData.accel_x, latestData.accel_y, latestData.accel_z);
    
    return (
      <div className="fixed bottom-4 right-4 bg-black/90 text-white p-4 rounded-lg text-xs font-mono z-50 max-w-md border-2 border-green-500">
        <div className="font-bold mb-2 text-green-400">🎯 TEMPS RÉEL ADXL345 - FORMULES CORRECTES</div>
        <div className="grid grid-cols-2 gap-1">
          <div>accel_x:</div><div className="text-blue-400">{latestData.accel_x?.toFixed(3)}g</div>
          <div>→ roll:</div><div className="text-blue-400">{normalRoll.toFixed(1)}°</div>
          <div>accel_y:</div><div className="text-amber-400">{latestData.accel_y?.toFixed(3)}g</div>
          <div>→ pitch:</div><div className="text-amber-400">{normalPitch.toFixed(1)}°</div>
          <div>accel_z:</div><div className="text-purple-400">{latestData.accel_z?.toFixed(3)}g</div>
          <div>Magnitude:</div><div className="text-purple-400">{movement.magnitude.toFixed(3)}g</div>
        </div>
        <div className="mt-2 border-t border-green-500 pt-1">
          <div className="text-green-300">Formules: atan2(X/√(Y²+Z²)) • atan2(Y/√(X²+Z²))</div>
          <div className="text-yellow-300">Dernière MAJ: {lastUpdate.toLocaleTimeString()}</div>
          <div className={`text-sm font-bold ${
            movement.status === 'FORT' ? 'text-red-400 animate-pulse' : 
            movement.status === 'FAIBLE' ? 'text-yellow-400' : 'text-blue-400'
          }`}>
            {movement.status === 'FORT' ? '🚀 MOUVEMENT FORT' : 
             movement.status === 'FAIBLE' ? '⚡ MOUVEMENT FAIBLE' : '✅ SYSTÈME STABLE'}
          </div>
        </div>
      </div>
    );
  };

  // FONCTIONS POUR LA TEMPÉRATURE
  const getTemperatureTrend = (temp: number | undefined) => {
    if (!temp) return "neutral";
    if (temp > 30) return "critical";
    if (temp > 25) return "up";
    if (temp < 10) return "down";
    return "neutral";
  };

  const getTemperatureStatus = (temp: number | undefined) => {
    if (!temp) return "En attente";
    if (temp > 30) return "Critique";
    if (temp > 25) return "Élevée";
    if (temp < 10) return "Basse";
    return "Normale";
  };

  return (
    <>
      {showOnboarding && <Onboarding onComplete={() => setShowOnboarding(false)} />}
      
      <FullscreenVisualization
        isOpen={showFullscreen}
        onClose={() => setShowFullscreen(false)}
        pitch={sensorData.pitch}
        roll={sensorData.roll}
        luminosity={sensorData.luminosity}
        temperature={temperature}
        humidity={humidity}
        powerOutput={estimatedPower}
        efficiency={efficiency}
        isLoading={isSolarDataLoading}
      />

      {!showOnboarding && (
        <div className="min-h-screen bg-background flex flex-col">
          {/* Header avec indicateur temps réel */}
          <header className="border-b border-border/50 bg-gradient-to-r from-card/80 via-card/70 to-card/80 backdrop-blur-xl sticky top-0 z-50 shadow-2xl">
            <div className="absolute inset-0 bg-gradient-radial opacity-30 pointer-events-none" />
            <div className="container mx-auto px-4 py-5 relative z-10">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="relative group">
                    <div className="absolute inset-0 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl blur-md group-hover:blur-lg transition-all duration-300 animate-pulse" />
                    <div className="relative p-3 rounded-xl bg-gradient-to-br from-green-500 via-emerald-500 to-green-400 shadow-lg group-hover:scale-110 transition-transform duration-300">
                      <Sun className="w-7 h-7 text-white drop-shadow-lg" />
                    </div>
                  </div>
                  <div>
                    <h1 className="text-3xl font-black bg-gradient-to-r from-green-600 via-emerald-600 to-green-500 bg-clip-text text-transparent drop-shadow-sm">
                      SolarTracker Live
                    </h1>
                    <p className="text-sm font-medium text-muted-foreground/90 flex items-center gap-2 mt-1">
                      <span className={`w-1.5 h-1.5 rounded-full ${isSolarDataLoading ? 'bg-yellow-500' : error ? 'bg-red-500' : latestData ? 'bg-green-500 animate-pulse' : 'bg-gray-500'} animate-pulse`} />
                      {isSolarDataLoading ? "Chargement..." : error ? "Erreur connexion" : latestData ? "🎯 Tracking ADXL345 (Formules atan2)" : "En attente de données"}
                      {latestData && ` • MAJ: ${lastUpdate.toLocaleTimeString()}`}
                    </p>
                  </div>
                </div>
                <ConnectionStatus isConnected={isConnected} lastUpdate={lastUpdate} />
              </div>
            </div>
          </header>

          {/* Main Content */}
          <main className="container mx-auto px-4 py-8 relative z-10">
            {/* Weather & Alert Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
              <WeatherSimulation onWeatherChange={handleWeatherChange} />
              <div className="lg:col-span-2">
                <EfficiencyAlert 
                  efficiency={efficiency ? efficiency * 100 : 0} 
                  isAutoMode={isAutoMode}
                  avgLuminosity={avgLuminosity || 0}
                  temperature={temperature || 0}
                  humidity={humidity || 0}
                />
              </div>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <StatsCard
                title="Position Pitch"
                value={realTimePitch.toFixed(1)}
                unit="°"
                icon={Gauge}
                variant="solar"
                trend="neutral"
                trendValue="ADXL345 atan2()"
                isLoading={isSolarDataLoading}
              />
              <StatsCard
                title="Position Roll"
                value={realTimeRoll.toFixed(1)}
                unit="°"
                icon={Activity}
                variant="energy"
                trend="neutral"
                trendValue="ADXL345 atan2()"
                isLoading={isSolarDataLoading}
              />
              <StatsCard
                title="Luminosité"
                value={avgLuminosity ? Math.round(avgLuminosity) : "N/A"}
                unit="lux"
                icon={Sun}
                variant="tech"
                trend={avgLuminosity ? "up" : "neutral"}
                trendValue={avgLuminosity ? "Données ESP32" : "En attente"}
                isLoading={isSolarDataLoading}
              />
              <StatsCard
                title="Température"
                value={temperature ? temperature.toFixed(1) : "N/A"}
                unit="°C"
                icon={Thermometer}
                variant="temperature"
                trend={getTemperatureTrend(temperature)}
                trendValue={getTemperatureStatus(temperature)}
                isLoading={isSolarDataLoading}
              />
            </div>

            {/* Panel Visualization & Control */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
              <div className="lg:col-span-2 relative group">
                <Button
                  onClick={() => setShowFullscreen(true)}
                  variant="outline"
                  size="sm"
                  className="absolute top-4 right-4 z-20 bg-background/80 backdrop-blur-sm border-2 border-green-500/50 hover:border-green-500/80 hover:bg-background shadow-lg"
                >
                  <Maximize2 className="w-4 h-4 mr-2" />
                  Plein Écran
                </Button>
                
                {/* Indicateur temps réel */}
                <div className="absolute top-4 left-4 z-20 bg-green-600 text-white px-3 py-1 rounded-lg text-sm font-bold flex items-center gap-2 animate-pulse">
                  <div className="w-2 h-2 bg-white rounded-full animate-ping" />
                  🔴 CONVERSION atan2()
                </div>
                
                <SolarPanelVisualization
                  pitch={sensorData.pitch}
                  roll={sensorData.roll}
                  luminosity={sensorData.luminosity}
                  temperature={temperature}
                  humidity={humidity}
                  powerOutput={estimatedPower}
                  efficiency={efficiency}
                  isLoading={isSolarDataLoading}
                />
              </div>
              <div>
                <ControlPanel
                  onHorizontalChange={handleHorizontalChange}
                  onVerticalChange={handleVerticalChange}
                  onModeToggle={handleModeToggle}
                  onReset={handleReset}
                  isAutoMode={isAutoMode}
                  currentHorizontal={latestData?.servo_roll || 0}
                  currentVertical={latestData?.servo_pitch || 0}
                  temperature={temperature}
                  humidity={humidity}
                  ldrData={sensorData.luminosity}
                />
              </div>
            </div>

            {/* Performance Chart */}
            <PerformanceChart 
              data={displayPerformanceData} 
              isLoading={isSolarDataLoading}
              title={solarData ? `Historique temps réel (${solarData.length} mesures)` : "En attente de données"}
            />
          </main>

          {/* Footer avec données techniques */}
          <footer className="mt-auto border-t border-border/50 bg-gradient-to-b from-card/50 via-card/30 to-background relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-green-500/5 via-transparent to-emerald-500/5 pointer-events-none" />
            
            <div className="container mx-auto px-4 py-8 relative z-10">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-6">
                {/* ADXL345 Live Data */}
                <div className="space-y-3">
                  <h4 className="font-bold text-sm uppercase tracking-wider bg-gradient-to-r from-green-500 to-emerald-500 bg-clip-text text-transparent flex items-center gap-2">
                    <Gauge className="w-4 h-4 text-green-500" />
                    ADXL345 LIVE
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center justify-between p-2 rounded-lg bg-card/50 border border-green-500/30 transition-colors">
                      <span className="text-muted-foreground">Pitch (atan2)</span>
                      <span className="font-bold text-green-600">{realTimePitch.toFixed(1)}°</span>
                    </div>
                    <div className="flex items-center justify-between p-2 rounded-lg bg-card/50 border border-green-500/30 transition-colors">
                      <span className="text-muted-foreground">Roll (atan2)</span>
                      <span className="font-bold text-green-600">{realTimeRoll.toFixed(1)}°</span>
                    </div>
                    <div className="flex items-center justify-between p-2 rounded-lg bg-card/50 border border-green-500/30 transition-colors">
                      <span className="text-muted-foreground">Accel Z</span>
                      <span className="font-bold text-green-600">{latestData?.accel_z?.toFixed(3)}g</span>
                    </div>
                    <div className="flex items-center justify-between p-2 rounded-lg bg-card/50 border border-green-500/30 transition-colors">
                      <span className="text-muted-foreground">Formules</span>
                      <span className="font-mono text-xs bg-green-100 text-green-700 px-2 py-1 rounded">atan2()</span>
                    </div>
                  </div>
                </div>

                {/* System Status */}
                <div className="space-y-3">
                  <h4 className="font-bold text-sm uppercase tracking-wider bg-gradient-to-r from-blue-500 to-cyan-500 bg-clip-text text-transparent flex items-center gap-2">
                    <Activity className="w-4 h-4 text-blue-500" />
                    Statut Système
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center justify-between p-2 rounded-lg bg-card/50 border border-border/30">
                      <span className="text-muted-foreground">ESP32</span>
                      <span className={`font-mono font-bold ${latestData ? 'text-green-500' : 'text-yellow-500'}`}>
                        {latestData ? 'Connecté' : 'En attente'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-2 rounded-lg bg-card/50 border border-border/30">
                      <span className="text-muted-foreground">Mode</span>
                      <span className={`font-mono font-bold ${isAutoMode ? 'text-emerald-500' : 'text-blue-500'}`}>
                        {isAutoMode ? 'Auto' : 'Manuel'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-2 rounded-lg bg-card/50 border border-border/30">
                      <span className="text-muted-foreground">Rafraîchissement</span>
                      <span className="font-mono font-bold text-cyan-600">1s</span>
                    </div>
                    <div className="flex items-center justify-between p-2 rounded-lg bg-card/50 border border-border/30">
                      <span className="text-muted-foreground">Données</span>
                      <span className="font-mono font-bold text-purple-600">
                        {solarData ? solarData.length : '0'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Sensor Data */}
                <div className="space-y-3">
                  <h4 className="font-bold text-sm uppercase tracking-wider bg-gradient-to-r from-amber-500 to-orange-500 bg-clip-text text-transparent flex items-center gap-2">
                    <Sun className="w-4 h-4 text-amber-500" />
                    Capteurs
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center justify-between p-2 rounded-lg bg-card/50 border border-amber-500/30">
                      <span className="text-muted-foreground">LDR Nord</span>
                      <span className="font-bold text-amber-600">{latestData?.ldr_north || 'N/A'}</span>
                    </div>
                    <div className="flex items-center justify-between p-2 rounded-lg bg-card/50 border border-amber-500/30">
                      <span className="text-muted-foreground">LDR Sud</span>
                      <span className="font-bold text-amber-600">{latestData?.ldr_south || 'N/A'}</span>
                    </div>
                    <div className="flex items-center justify-between p-2 rounded-lg bg-card/50 border border-amber-500/30">
                      <span className="text-muted-foreground">LDR Est</span>
                      <span className="font-bold text-amber-600">{latestData?.ldr_east || 'N/A'}</span>
                    </div>
                    <div className="flex items-center justify-between p-2 rounded-lg bg-card/50 border border-amber-500/30">
                      <span className="text-muted-foreground">LDR Ouest</span>
                      <span className="font-bold text-amber-600">{latestData?.ldr_west || 'N/A'}</span>
                    </div>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="space-y-3">
                  <h4 className="font-bold text-sm uppercase tracking-wider bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent flex items-center gap-2">
                    <Cog className="w-4 h-4 text-purple-500" />
                    Actions
                  </h4>
                  <div className="space-y-2">
                    <Button 
                      onClick={() => setShowFullscreen(true)}
                      variant="outline" 
                      size="sm" 
                      className="w-full justify-start"
                    >
                      <Maximize2 className="w-4 h-4 mr-2" />
                      Plein écran
                    </Button>
                    <Button 
                      onClick={handleReset}
                      variant="outline" 
                      size="sm" 
                      className="w-full justify-start"
                    >
                      <Cog className="w-4 h-4 mr-2" />
                      Reset position
                    </Button>
                    <Button 
                      onClick={() => {
                        localStorage.removeItem("solartracker-onboarding-completed");
                        setShowOnboarding(true);
                      }}
                      variant="outline" 
                      size="sm" 
                      className="w-full justify-start"
                    >
                      <Sun className="w-4 h-4 mr-2" />
                      Tutoriel
                    </Button>
                  </div>
                </div>
              </div>

              {/* Bottom Bar */}
              <div className="pt-6 border-t border-border/30 flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-lg bg-gradient-to-br from-green-500 via-emerald-500 to-green-400">
                    <Sun className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                      SolarTracker Live Dashboard
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {latestData ? 'Tracking ADXL345 • Conversion atan2() • Rafraîchissement: 1s' : 'En attente connexion ESP32'}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <div className={`w-1.5 h-1.5 rounded-full ${error ? 'bg-red-500' : latestData ? 'bg-green-500 animate-pulse' : 'bg-yellow-500'} animate-pulse`} />
                    {error ? 'Erreur API' : latestData ? 'Système Opérationnel' : 'En attente ESP32'}
                  </span>
                  <span>•</span>
                  <span>v3.1.0 atan2</span>
                  <span>•</span>
                  <span className="flex items-center gap-1 text-green-600">
                    <Gauge className="w-3 h-3" />
                    ADXL345 atan2()
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Cog className="w-3 h-3 text-purple-500" />
                    Servo {latestData ? '✅' : '❌'}
                  </span>
                </div>
              </div>
            </div>
          </footer>

          {/* Debugger temps réel */}
          <RealTimeDebugger />
        </div>
      )}
    </>
  );
};

export default Index;