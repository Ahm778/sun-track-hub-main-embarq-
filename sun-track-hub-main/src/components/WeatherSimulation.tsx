import { Cloud, CloudRain, Sun, Wind } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";

type WeatherCondition = "sunny" | "cloudy" | "rainy" | "windy";

interface WeatherSimulationProps {
  onWeatherChange?: (condition: WeatherCondition, efficiency: number) => void;
}

const weatherConditions = [
  { type: "sunny" as WeatherCondition, icon: Sun, label: "Ensoleillé", color: "text-solar", efficiency: 1.0, gradient: "from-solar via-solar-light to-solar-glow" },
  { type: "cloudy" as WeatherCondition, icon: Cloud, label: "Nuageux", color: "text-muted-foreground", efficiency: 0.6, gradient: "from-muted to-muted-foreground" },
  { type: "rainy" as WeatherCondition, icon: CloudRain, label: "Pluvieux", color: "text-blue-400", efficiency: 0.3, gradient: "from-blue-400 to-blue-600" },
  { type: "windy" as WeatherCondition, icon: Wind, label: "Venteux", color: "text-tech", efficiency: 0.8, gradient: "from-tech to-tech-dark" },
];

const WeatherSimulation = ({ onWeatherChange }: WeatherSimulationProps) => {
  const [currentWeather, setCurrentWeather] = useState<WeatherCondition>("sunny");
  const [isChanging, setIsChanging] = useState(false);

  useEffect(() => {
    // Simulate weather changes every 30 seconds
    const interval = setInterval(() => {
      setIsChanging(true);
      setTimeout(() => {
        const randomWeather = weatherConditions[Math.floor(Math.random() * weatherConditions.length)];
        setCurrentWeather(randomWeather.type);
        onWeatherChange?.(randomWeather.type, randomWeather.efficiency);
        setIsChanging(false);
      }, 500);
    }, 30000);

    return () => clearInterval(interval);
  }, [onWeatherChange]);

  const weather = weatherConditions.find(w => w.type === currentWeather) || weatherConditions[0];
  const WeatherIcon = weather.icon;

  return (
    <Card className="p-4 bg-gradient-to-br from-card via-card/95 to-card/90 border-2 border-primary/20 hover:border-primary/40 transition-all duration-500 group relative overflow-hidden">
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
        <div className={cn("absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl", `bg-gradient-to-br ${weather.gradient} opacity-20`)} />
      </div>

      <div className="relative z-10 flex items-center gap-3">
        <div className={cn(
          "p-2.5 rounded-xl shadow-lg transition-all duration-500",
          `bg-gradient-to-br ${weather.gradient}`,
          isChanging && "animate-pulse scale-110"
        )}>
          <WeatherIcon className="w-5 h-5 text-white" />
        </div>
        
        <div className="flex-1">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Conditions</p>
          <p className={cn("text-sm font-bold", weather.color)}>{weather.label}</p>
        </div>

        <div className="text-right">
          <p className="text-xs font-semibold text-muted-foreground">Efficacité</p>
          <p className={cn("text-lg font-black", weather.color)}>
            {(weather.efficiency * 100).toFixed(0)}%
          </p>
        </div>
      </div>

      {/* Weather particles effect */}
      {currentWeather === "rainy" && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {[...Array(15)].map((_, i) => (
            <div
              key={i}
              className="absolute w-0.5 h-4 bg-blue-400/30 animate-[slide-down_1s_linear_infinite]"
              style={{
                left: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 1000}ms`,
              }}
            />
          ))}
        </div>
      )}
    </Card>
  );
};

export default WeatherSimulation;
