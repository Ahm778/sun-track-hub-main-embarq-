import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertTriangle, CheckCircle, Info, TrendingUp, Zap, Sparkles, Sun, Moon, Cloud, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";

interface EfficiencyAlertProps {
  efficiency: number;
  isAutoMode: boolean;
  avgLuminosity: number;
  className?: string;
  showAnimation?: boolean;
  temperature?: number; // Ajouté
  humidity?: number; // Ajouté
}

const EfficiencyAlert = ({ 
  efficiency, 
  isAutoMode, 
  avgLuminosity, 
  className,
  showAnimation = true 
}: EfficiencyAlertProps) => {
  const [isVisible, setIsVisible] = useState(false);
  const [particles, setParticles] = useState<Array<{x: number, y: number, size: number, delay: number}>>([]);
  const efficiencyNum = parseFloat(efficiency.toString());

  // Initialize particles based on efficiency
  useEffect(() => {
    const particleCount = Math.floor((efficiencyNum / 100) * 12) + 3;
    const newParticles = Array.from({ length: particleCount }, (_, i) => ({
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 2 + 1,
      delay: Math.random() * 3
    }));
    setParticles(newParticles);
    setIsVisible(true);
  }, [efficiencyNum]);

  // Determine alert configuration
  let alertConfig = {
    type: "info" as "success" | "warning" | "info" | "error" | "premium",
    icon: Info,
    title: "",
    message: "",
    gradient: "from-sky-500 to-blue-600",
    bgGradient: "from-sky-50/40 to-blue-50/20",
    border: "border-sky-200/60",
    iconBg: "from-sky-500 to-blue-600",
    particles: "from-sky-400/30 to-blue-400/20",
    animation: "animate-pulse-gentle",
    statusIcon: Sparkles
  };

  if (efficiencyNum >= 90) {
    alertConfig = {
      type: "premium",
      icon: Zap,
      title: "🌟 Performance Exceptionnelle",
      message: "Votre système atteint des records d'efficacité ! Production maximale garantie.",
      gradient: "from-yellow-500 via-amber-500 to-orange-500",
      bgGradient: "from-yellow-50/50 via-amber-50/30 to-orange-50/20",
      border: "border-amber-200/70",
      iconBg: "from-yellow-500 to-amber-500",
      particles: "from-yellow-400/40 to-amber-400/30",
      animation: "animate-pulse-premium",
      statusIcon: Sparkles
    };
  } else if (efficiencyNum >= 80) {
    alertConfig = {
      type: "success",
      icon: CheckCircle,
      title: "✅ Efficacité Optimale",
      message: "Votre système fonctionne à son rendement maximal ! Performance excellente.",
      gradient: "from-emerald-500 to-green-500",
      bgGradient: "from-emerald-50/40 to-green-50/20",
      border: "border-emerald-200/60",
      iconBg: "from-emerald-500 to-green-500",
      particles: "from-emerald-400/30 to-green-400/20",
      animation: "animate-bounce-gentle",
      statusIcon: Sun
    };
  } else if (efficiencyNum >= 70) {
    alertConfig = {
      type: "info",
      icon: TrendingUp,
      title: "📈 Bonne Performance",
      message: isAutoMode 
        ? "Le système d'IA optimise activement la trajectoire solaire."
        : "Activez le mode automatique pour bénéficier de l'optimisation intelligente.",
      gradient: "from-sky-500 to-blue-600",
      bgGradient: "from-sky-50/40 to-blue-50/20",
      border: "border-sky-200/60",
      iconBg: "from-sky-500 to-blue-600",
      particles: "from-sky-400/30 to-blue-400/20",
      animation: "animate-float-gentle",
      statusIcon: TrendingUp
    };
  } else if (efficiencyNum >= 50) {
    alertConfig = {
      type: "warning",
      icon: AlertTriangle,
      title: "⚠️ Performance Modérée",
      message: isAutoMode
        ? "Le système compense les conditions météo sous-optimales."
        : "Ajustez manuellement l'orientation ou activez le tracking automatique.",
      gradient: "from-amber-500 to-orange-500",
      bgGradient: "from-amber-50/40 to-orange-50/20",
      border: "border-amber-200/60",
      iconBg: "from-amber-500 to-orange-500",
      particles: "from-amber-400/30 to-orange-400/20",
      animation: "animate-pulse-warning",
      statusIcon: Cloud
    };
  } else if (efficiencyNum >= 30) {
    alertConfig = {
      type: "error",
      icon: AlertTriangle,
      title: "🔻 Efficacité Réduite",
      message: avgLuminosity < 100
        ? "Conditions nocturnes détectées. Performance limitée par l'ensoleillement."
        : "Vérifiez l'alignement des panneaux et les obstructions éventuelles.",
      gradient: "from-rose-500 to-red-500",
      bgGradient: "from-rose-50/40 to-red-50/20",
      border: "border-rose-200/60",
      iconBg: "from-rose-500 to-red-500",
      particles: "from-rose-400/30 to-red-400/20",
      animation: "animate-pulse-critical",
      statusIcon: Moon
    };
  } else {
    alertConfig = {
      type: "error",
      icon: AlertTriangle,
      title: "🚨 Attention Requise",
      message: "Efficacité critique. Vérifiez l'état du système et les connexions.",
      gradient: "from-red-500 to-rose-600",
      bgGradient: "from-red-50/40 to-rose-50/20",
      border: "border-red-200/60",
      iconBg: "from-red-500 to-rose-600",
      particles: "from-red-400/40 to-rose-400/30",
      animation: "animate-pulse-urgent",
      statusIcon: RefreshCw
    };
  }

  const Icon = alertConfig.icon;
  const StatusIcon = alertConfig.statusIcon;

  return (
    <Alert className={cn(
      "relative overflow-hidden border-2 backdrop-blur-sm transition-all duration-700 group cursor-pointer",
      "hover:scale-[1.02] hover:shadow-xl hover:-translate-y-1",
      alertConfig.border,
      `bg-gradient-to-br ${alertConfig.bgGradient}`,
      showAnimation && isVisible && "animate-fade-in-up",
      className
    )}>
      
      {/* Animated Background Effects */}
      <div className="absolute inset-0">
        {/* Main Glow Effect */}
        <div className={cn(
          "absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl transition-all duration-1000",
          `bg-gradient-to-br ${alertConfig.gradient} opacity-20`,
          "group-hover:opacity-30 group-hover:scale-125"
        )} />
        
        {/* Secondary Glow */}
        <div className={cn(
          "absolute bottom-0 left-0 w-24 h-24 rounded-full blur-2xl transition-all duration-1000 delay-300",
          `bg-gradient-to-br ${alertConfig.gradient} opacity-15`,
          "group-hover:opacity-25 group-hover:scale-110"
        )} />

        {/* Particle System */}
        <div className="absolute inset-0 pointer-events-none">
          {particles.map((particle, i) => (
            <div
              key={i}
              className={cn(
                "absolute rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500",
                `bg-gradient-to-br ${alertConfig.particles}`
              )}
              style={{
                width: `${particle.size}px`,
                height: `${particle.size}px`,
                left: `${particle.x}%`,
                top: `${particle.y}%`,
                animation: `float ${6 + particle.delay}s ease-in-out infinite ${particle.delay}s`,
              }}
            />
          ))}
        </div>

        {/* Animated Grid Pattern */}
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-1000">
          <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(100,116,139,0.02)_50%,transparent_75%)] bg-[size:20px_20px]" />
        </div>
      </div>

      {/* Shine Effect */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-1000 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -skew-x-12 translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-1500" />
      </div>

      <div className="relative z-10 flex items-start gap-4">
        {/* Enhanced Icon Container */}
        <div className="relative group/icon">
          {/* Icon Halo */}
          <div className={cn(
            "absolute inset-0 rounded-2xl blur-lg transition-all duration-500 opacity-40",
            `bg-gradient-to-br ${alertConfig.gradient}`,
            "group-hover/icon:scale-110 group-hover/icon:opacity-60"
          )} />
          
          {/* Main Icon */}
          <div className={cn(
            "relative p-3 rounded-2xl shadow-xl transition-all duration-500",
            `bg-gradient-to-br ${alertConfig.iconBg}`,
            alertConfig.animation,
            "group-hover/icon:scale-110 group-hover/icon:rotate-6"
          )}>
            <Icon className="w-6 h-6 text-white drop-shadow-lg" />
          </div>

          {/* Status Indicator */}
          <div className="absolute -top-1 -right-1">
            <div className={cn(
              "p-1 rounded-full border-2 border-white shadow-lg",
              `bg-gradient-to-br ${alertConfig.iconBg}`
            )}>
              <StatusIcon className="w-3 h-3 text-white animate-pulse" />
            </div>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 space-y-2">
          {/* Header with Efficiency Badge */}
          <div className="flex items-center gap-3">
            <h4 className={cn(
              "font-bold text-base tracking-wide transition-all duration-300",
              "group-hover:scale-105 group-hover:translate-x-1",
              alertConfig.type === "premium" && "bg-gradient-to-r from-yellow-600 to-orange-600 bg-clip-text text-transparent",
              alertConfig.type === "success" && "text-emerald-700",
              alertConfig.type === "info" && "text-sky-700", 
              alertConfig.type === "warning" && "text-amber-700",
              alertConfig.type === "error" && "text-rose-700"
            )}>
              {alertConfig.title}
            </h4>
            
            {/* Efficiency Badge */}
            <div className={cn(
              "px-3 py-1 rounded-full text-xs font-black backdrop-blur-sm border transition-all duration-300",
              "group-hover:scale-110",
              alertConfig.type === "premium" && "bg-yellow-500/10 text-yellow-700 border-yellow-200/50",
              alertConfig.type === "success" && "bg-emerald-500/10 text-emerald-700 border-emerald-200/50",
              alertConfig.type === "info" && "bg-sky-500/10 text-sky-700 border-sky-200/50",
              alertConfig.type === "warning" && "bg-amber-500/10 text-amber-700 border-amber-200/50",
              alertConfig.type === "error" && "bg-rose-500/10 text-rose-700 border-rose-200/50"
            )}>
              {efficiencyNum}%
            </div>
          </div>

          {/* Message with Enhanced Styling */}
          <AlertDescription className={cn(
            "text-sm leading-relaxed transition-all duration-500",
            "group-hover:translate-x-1",
            alertConfig.type === "premium" && "text-amber-600/90",
            alertConfig.type === "success" && "text-emerald-600/90",
            alertConfig.type === "info" && "text-sky-600/90",
            alertConfig.type === "warning" && "text-amber-600/90", 
            alertConfig.type === "error" && "text-rose-600/90"
          )}>
            {}
            
            {/* Additional Context */}
            <div className="mt-2 flex items-center gap-2 text-xs opacity-80">
              <div className={cn(
                "w-2 h-2 rounded-full animate-pulse",
                alertConfig.type === "premium" && "bg-yellow-500",
                alertConfig.type === "success" && "bg-emerald-500",
                alertConfig.type === "info" && "bg-sky-500",
                alertConfig.type === "warning" && "bg-amber-500",
                alertConfig.type === "error" && "bg-rose-500"
              )} />
              <span>
                {isAutoMode ? "Mode Auto Actif" : "Mode Manuel"} • {avgLuminosity} lux
              </span>
            </div>
          </AlertDescription>
        </div>
      </div>

      {/* Progress Indicator */}
      <div className="relative mt-3 h-1.5 bg-white/30 rounded-full overflow-hidden backdrop-blur-sm">
        <div 
          className={cn(
            "h-full rounded-full transition-all duration-1000 ease-out relative overflow-hidden",
            `bg-gradient-to-r ${alertConfig.gradient}`
          )}
          style={{ width: `${efficiencyNum}%` }}
        >
          {/* Shine Effect on Progress */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent -skew-x-12 animate-shine" />
        </div>
      </div>

      {/* Custom Animations */}
      <style>
        {`
          @keyframes fade-in-up {
            0% {
              opacity: 0;
              transform: translateY(10px);
            }
            100% {
              opacity: 1;
              transform: translateY(0);
            }
          }
          @keyframes float {
            0%, 100% {
              transform: translateY(0px) rotate(0deg);
              opacity: 0.6;
            }
            50% {
              transform: translateY(-10px) rotate(180deg);
              opacity: 0.8;
            }
          }
          @keyframes shine {
            0% { transform: translateX(-100%) skewX(-12deg); }
            100% { transform: translateX(200%) skewX(-12deg); }
          }
          @keyframes pulse-premium {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.05); box-shadow: 0 0 30px rgba(234, 179, 8, 0.4); }
          }
          @keyframes bounce-gentle {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-3px); }
          }
          @keyframes float-gentle {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-2px); }
          }
          @keyframes pulse-warning {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.8; }
          }
          @keyframes pulse-critical {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.02); }
          }
          @keyframes pulse-urgent {
            0%, 100% { transform: scale(1); opacity: 1; }
            50% { transform: scale(1.03); opacity: 0.9; }
          }
          .animate-fade-in-up {
            animation: fade-in-up 0.6s ease-out;
          }
          .animate-pulse-premium {
            animation: pulse-premium 2s ease-in-out infinite;
          }
          .animate-bounce-gentle {
            animation: bounce-gentle 2s ease-in-out infinite;
          }
          .animate-float-gentle {
            animation: float-gentle 3s ease-in-out infinite;
          }
          .animate-pulse-warning {
            animation: pulse-warning 2s ease-in-out infinite;
          }
          .animate-pulse-critical {
            animation: pulse-critical 1.5s ease-in-out infinite;
          }
          .animate-pulse-urgent {
            animation: pulse-urgent 1s ease-in-out infinite;
          }
          .animate-shine {
            animation: shine 2s ease-in-out infinite;
          }
        `}
      </style>
    </Alert>
  );
};

export default EfficiencyAlert;