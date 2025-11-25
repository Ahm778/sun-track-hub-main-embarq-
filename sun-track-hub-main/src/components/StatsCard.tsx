import { LucideIcon, TrendingUp, TrendingDown, Sparkles, Zap, Sun, Activity, Eye, Target, Battery, Clock, Thermometer } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useState, useRef, useEffect } from "react";

interface StatsCardProps {
  title: string;
  value: string | number;
  unit?: string;
  icon: LucideIcon;
  trend?: "up" | "down" | "neutral" | "critical" | "real";
  trendValue?: string;
  variant?: "default" | "solar" | "energy" | "tech" | "efficiency" | "performance" | "premium" | "quantum" | "temperature";
  description?: string;
  progress?: number;
  animationDelay?: number;
  sparkleEffect?: boolean;
  interactive?: boolean;
  onClick?: () => void;
  isLoading?: boolean;
}

const StatsCard = ({ 
  title, 
  value, 
  unit, 
  icon: Icon, 
  trend, 
  trendValue,
  variant = "default",
  description,
  progress = 75,
  animationDelay = 0,
  sparkleEffect = true,
  interactive = true,
  onClick
}: StatsCardProps) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isClicked, setIsClicked] = useState(false);
  const [particles, setParticles] = useState<Array<{x: number, y: number, size: number, delay: number}>>([]);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const newParticles = Array.from({ length: sparkleEffect ? 8 : 0 }, (_, i) => ({
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 3 + 1,
      delay: Math.random() * 5
    }));
    setParticles(newParticles);
  }, [sparkleEffect]);

  const variantConfig = {
    default: {
      border: "border-slate-200/60 hover:border-sky-300/80",
      gradient: "bg-gradient-to-br from-sky-500 to-blue-600",
      bg: "from-white/95 via-sky-50/40 to-blue-50/30",
      text: "text-sky-600",
      glow: "from-sky-200/30 to-blue-200/20",
      shadow: "shadow-sky-500/10",
      accent: "bg-sky-500"
    },
    solar: {
      border: "border-amber-200/60 hover:border-amber-300/80",
      gradient: "bg-gradient-to-br from-amber-500 to-orange-500",
      bg: "from-white/95 via-amber-50/40 to-orange-50/30",
      text: "text-amber-600",
      glow: "from-amber-200/30 to-orange-200/20",
      shadow: "shadow-amber-500/10",
      accent: "bg-amber-500"
    },
    energy: {
      border: "border-emerald-200/60 hover:border-emerald-300/80",
      gradient: "bg-gradient-to-br from-emerald-500 to-green-500",
      bg: "from-white/95 via-emerald-50/40 to-green-50/30",
      text: "text-emerald-600",
      glow: "from-emerald-200/30 to-green-200/20",
      shadow: "shadow-emerald-500/10",
      accent: "bg-emerald-500"
    },
    tech: {
      border: "border-indigo-200/60 hover:border-indigo-300/80",
      gradient: "bg-gradient-to-br from-indigo-500 to-purple-600",
      bg: "from-white/95 via-indigo-50/40 to-purple-50/30",
      text: "text-indigo-600",
      glow: "from-indigo-200/30 to-purple-200/20",
      shadow: "shadow-indigo-500/10",
      accent: "bg-indigo-500"
    },
    efficiency: {
      border: "border-teal-200/60 hover:border-teal-300/80",
      gradient: "bg-gradient-to-br from-teal-500 to-cyan-500",
      bg: "from-white/95 via-teal-50/40 to-cyan-50/30",
      text: "text-teal-600",
      glow: "from-teal-200/30 to-cyan-200/20",
      shadow: "shadow-teal-500/10",
      accent: "bg-teal-500"
    },
    performance: {
      border: "border-rose-200/60 hover:border-rose-300/80",
      gradient: "bg-gradient-to-br from-rose-500 to-pink-600",
      bg: "from-white/95 via-rose-50/40 to-pink-50/30",
      text: "text-rose-600",
      glow: "from-rose-200/30 to-pink-200/20",
      shadow: "shadow-rose-500/10",
      accent: "bg-rose-500"
    },
    premium: {
      border: "border-yellow-200/60 hover:border-yellow-300/80",
      gradient: "bg-gradient-to-br from-yellow-500 to-amber-500",
      bg: "from-white/95 via-yellow-50/40 to-amber-50/30",
      text: "text-yellow-600",
      glow: "from-yellow-200/30 to-amber-200/20",
      shadow: "shadow-yellow-500/10",
      accent: "bg-yellow-500"
    },
    quantum: {
      border: "border-cyan-200/60 hover:border-cyan-300/80",
      gradient: "bg-gradient-to-br from-cyan-500 to-blue-500",
      bg: "from-white/95 via-cyan-50/40 to-blue-50/30",
      text: "text-cyan-600",
      glow: "from-cyan-200/30 to-blue-200/20",
      shadow: "shadow-cyan-500/10",
      accent: "bg-cyan-500"
    },
    temperature: {
      border: "border-red-200/60 hover:border-red-300/80",
      gradient: "bg-gradient-to-br from-red-500 to-orange-500",
      bg: "from-white/95 via-red-50/40 to-orange-50/30",
      text: "text-red-600",
      glow: "from-red-200/30 to-orange-200/20",
      shadow: "shadow-red-500/10",
      accent: "bg-red-500"
    }
  };

  const config = variantConfig[variant];

  const TrendIcon = trend === "up" ? TrendingUp : 
                   trend === "down" ? TrendingDown : 
                   trend === "critical" ? Zap : 
                   Activity;

  const handleClick = () => {
    if (interactive) {
      setIsClicked(true);
      setTimeout(() => setIsClicked(false), 300);
      onClick?.();
    }
  };

  return (
    <Card 
      ref={cardRef}
      className={cn(
        "relative overflow-hidden transition-all duration-700 cursor-pointer",
        "bg-gradient-to-br backdrop-blur-sm border-2",
        config.bg,
        config.border,
        interactive && "hover:shadow-2xl hover:-translate-y-3 active:scale-95",
        isClicked && "scale-95",
        "animate-fade-in group"
      )}
      style={{ 
        animationDelay: `${animationDelay * 100}ms`,
      }}
      onMouseEnter={() => interactive && setIsHovered(true)}
      onMouseLeave={() => interactive && setIsHovered(false)}
      onClick={handleClick}
    >
      
      <div className="absolute inset-0">
        <div className={cn(
          "absolute top-0 right-0 w-40 h-40 rounded-full blur-3xl transition-all duration-1000",
          config.glow,
          isHovered ? "opacity-70 scale-150" : "opacity-30 scale-100"
        )} />
        <div className={cn(
          "absolute bottom-0 left-0 w-32 h-32 rounded-full blur-2xl transition-all duration-1000 delay-300",
          config.glow,
          isHovered ? "opacity-50 scale-125" : "opacity-20 scale-100"
        )} />
        
        <div className={cn(
          "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full blur-xl transition-all duration-1500",
          config.glow,
          isHovered ? "opacity-40 scale-200 rotate-180" : "opacity-10 scale-100 rotate-0"
        )} />

        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-1000">
          <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(100,116,139,0.03)_50%,transparent_75%)] bg-[size:40px_40px]" 
               style={{ animation: 'gridFlow 2s linear infinite' }} />
        </div>

        <div className="absolute inset-0 opacity-0 group-hover:opacity-30 transition-opacity duration-500">
          <div className="absolute top-0 left-0 w-full h-0.5 bg-gradient-to-r from-transparent via-current to-transparent" 
               style={{ animation: 'scan 2s linear infinite' }} />
          <div className="absolute bottom-0 left-0 w-full h-0.5 bg-gradient-to-r from-transparent via-current to-transparent" 
               style={{ animation: 'scan 2s linear infinite 1s' }} />
        </div>
      </div>

      <div className="absolute inset-0 pointer-events-none">
        {particles.map((particle, i) => (
          <div
            key={i}
            className={cn(
              "absolute rounded-full opacity-0 group-hover:opacity-100",
              config.glow.replace("from-", "bg-gradient-to-r from-").replace("200/30", "400/30")
            )}
            style={{
              width: `${particle.size}px`,
              height: `${particle.size}px`,
              left: `${particle.x}%`,
              top: `${particle.y}%`,
              animation: `float ${12 + particle.delay * 2}s ease-in-out infinite ${particle.delay}s`,
            }}
          />
        ))}
      </div>

      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-1000 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent -skew-x-12 translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-1500" />
      </div>

      {trend === "critical" && (
        <div className="absolute inset-0 rounded-[inherit] border-2 border-rose-400/50 animate-pulse" />
      )}

      <div className="relative z-10 p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="relative group/icon">
            <div className={cn(
              "absolute inset-0 rounded-2xl blur-xl transition-all duration-700 opacity-60",
              config.glow,
              isHovered && "scale-125"
            )} />
            
            <div className="absolute -inset-2 rounded-2xl border-2 border-current/20 opacity-0 group-hover/icon:opacity-100 transition-opacity duration-500" 
                 style={{ animation: 'spinSlow 8s linear infinite' }} />
            
            <div className={cn(
              "relative p-3 rounded-2xl shadow-2xl transition-all duration-700 group-hover/icon:scale-110 group-hover/icon:rotate-12",
              config.gradient,
              isHovered && "shadow-lg"
            )}>
              <Icon className="w-6 h-6 text-white drop-shadow-2xl" />
            </div>
            
            {trend && (
              <div className={cn(
                "absolute -top-2 -right-2 w-5 h-5 rounded-full border-2 border-white shadow-lg animate-pulse",
                trend === "up" ? "bg-emerald-500" :
                trend === "down" ? "bg-rose-500" :
                trend === "critical" ? "bg-red-500" :
                "bg-slate-500"
              )} />
            )}
          </div>

          {trend && (
            <div className={cn(
              "flex items-center gap-2 text-sm font-bold px-4 py-2.5 rounded-2xl backdrop-blur-lg border-2 transition-all duration-500 group-hover:scale-105 shadow-lg",
              trend === "up" 
                ? "text-emerald-700 bg-emerald-50/90 border-emerald-200/70 shadow-emerald-200/30" 
                : trend === "down" 
                ? "text-rose-700 bg-rose-50/90 border-rose-200/70 shadow-rose-200/30"
                : trend === "critical"
                ? "text-red-700 bg-red-50/90 border-red-200/70 shadow-red-200/30 animate-pulse"
                : "text-slate-700 bg-slate-50/90 border-slate-200/70 shadow-slate-200/30"
            )}>
              <TrendIcon className={cn(
                "w-4 h-4 transition-all duration-300",
                isHovered && "scale-125",
                trend === "critical" && "animate-bounce"
              )} />
              <span className="font-black tracking-wide">{trendValue}</span>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="group/title">
            <div className="flex items-center gap-2 mb-2">
              <p className="text-sm font-bold text-slate-700 tracking-wider uppercase">
                {title}
              </p>
              {description && (
                <Eye className="w-3 h-3 text-slate-400 opacity-0 group-hover/title:opacity-100 transition-opacity duration-300" />
              )}
            </div>
            {description && (
              <p className="text-xs text-slate-500 font-medium h-0 opacity-0 group-hover/title:h-auto group-hover/title:opacity-100 group-hover/title:mt-2 transition-all duration-500 overflow-hidden">
                {description}
              </p>
            )}
          </div>

          <div className="relative">
            <div className="flex items-baseline gap-2">
              <p className={cn(
                "text-4xl font-black transition-all duration-700 relative",
                config.text,
                isHovered && "scale-105 translate-x-2"
              )}>
                {value}
                <span className={cn(
                  "absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -skew-x-12 opacity-0 group-hover:opacity-100 transition-opacity duration-500",
                  config.text.replace("text-", "bg-clip-text text-transparent ")
                )}>
                  {value}
                </span>
              </p>
              {unit && (
                <span className="text-lg font-semibold text-slate-500/80 group-hover:text-slate-600 transition-all duration-300 group-hover:scale-110">
                  {unit}
                </span>
              )}
            </div>
            
            <div className={cn(
              "h-0.5 bg-gradient-to-r from-transparent via-current to-transparent mt-2 opacity-0 group-hover:opacity-100 transition-opacity duration-500",
              config.text
            )} />
          </div>
        </div>

        <div className="mt-6 space-y-3">
          <div className="flex justify-between items-center text-xs">
            <span className="font-bold text-slate-600 flex items-center gap-1">
              <Target className="w-3 h-3" />
              Performance
            </span>
            <span className={cn("font-black text-sm", config.text)}>
              {progress}%
            </span>
          </div>
          <div className="h-2.5 bg-slate-200/60 rounded-full overflow-hidden backdrop-blur-sm relative">
            <div 
              className={cn(
                "h-full rounded-full transition-all duration-1500 ease-out shadow-lg relative overflow-hidden",
                config.gradient
              )}
              style={{ width: `${progress}%` }}
            >
              <div className="absolute inset-0 bg-gradient-to-b from-white/40 to-transparent" />
              
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent -skew-x-12" 
                   style={{ animation: 'shine 2s ease-in-out infinite' }} />
              
              <div className="absolute inset-0">
                {[...Array(3)].map((_, i) => (
                  <div
                    key={i}
                    className="absolute w-1 h-1 bg-white/60 rounded-full animate-pulse"
                    style={{
                      left: `${20 + i * 25}%`,
                      top: '25%',
                      animationDelay: `${i * 0.5}s`
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-slate-200/40">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <div className={cn(
                  "w-2.5 h-2.5 rounded-full animate-pulse shadow-lg",
                  trend === "up" ? "bg-emerald-500" : 
                  trend === "down" ? "bg-rose-500" : 
                  trend === "critical" ? "bg-red-500" :
                  "bg-slate-500"
                )} />
                <span className={cn(
                  "text-xs font-black tracking-wide",
                  trend === "up" ? "text-emerald-600" : 
                  trend === "down" ? "text-rose-600" : 
                  trend === "critical" ? "text-red-600" :
                  "text-slate-500"
                )}>
                  {trend === "up" ? "OPTIMAL" : 
                   trend === "down" ? "ATTENTION" : 
                   trend === "critical" ? "CRITIQUE" : 
                   "STABLE"}
                </span>
              </div>
            </div>
            
            <div className={cn(
              "flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-black transition-all duration-300 group-hover:scale-105 border-2",
              config.text,
              "bg-white/60 backdrop-blur-sm border-current/20 shadow-sm"
            )}>
              <div className={cn("w-1.5 h-1.5 rounded-full animate-pulse", config.accent)} />
              <span>LIVE</span>
              <Clock className="w-3 h-3" />
            </div>
          </div>
        </div>
      </div>

      <div className={cn(
        "absolute inset-0 rounded-[inherit] border-2 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none",
        config.border.replace("border-", "border-").replace("/60", "/30")
      )} />

      {isClicked && (
        <div className={cn(
          "absolute inset-0 rounded-[inherit] bg-white/20 animate-ping pointer-events-none",
          config.glow.replace("from-", "bg-gradient-to-r from-")
        )} />
      )}

      <style>
        {`
          @keyframes gridFlow {
            0% { background-position: 0 0; }
            100% { background-position: 40px 40px; }
          }
          @keyframes scan {
            0% { transform: translateX(-100%); }
            100% { transform: translateX(100%); }
          }
          @keyframes spinSlow {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
          @keyframes shine {
            0% { transform: translateX(-100%) skewX(-12deg); }
            100% { transform: translateX(200%) skewX(-12deg); }
          }
          @keyframes float {
            0%, 100% {
              transform: translateY(0px) rotate(0deg);
              opacity: 0.6;
            }
            33% {
              transform: translateY(-20px) rotate(120deg);
              opacity: 0.8;
            }
            66% {
              transform: translateY(10px) rotate(240deg);
              opacity: 0.4;
            }
          }
        `}
      </style>
    </Card>
  );
};

export default StatsCard;