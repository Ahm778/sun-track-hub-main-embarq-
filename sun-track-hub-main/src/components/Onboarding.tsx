import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { 
  X, 
  ChevronRight, 
  ChevronLeft, 
  Sun, 
  Zap, 
  Activity, 
  Settings, 
  Sparkles,
  RotateCcw,
  Target,
  BarChart3,
  Shield,
  Cloud,
  Battery,
  Smartphone,
  Cpu,
  Globe,
  Leaf,
  TrendingUp,
  Satellite,
  Gauge,
  Database,
  ShieldCheck,
  CloudLightning,
  Wind,
  Users
} from "lucide-react";
import { cn } from "@/lib/utils";

interface OnboardingProps {
  onComplete: () => void;
}

interface Feature {
  title: string;
  desc: string;
  icon: React.ComponentType<any>;
  delay: number;
  stats?: string;
}

interface OnboardingStep {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  icon: React.ComponentType<any>;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  gradient: string;
  bgGradient: string;
  glowGradient: string;
  features: Feature[];
  animation: string;
  duration: number;
}

const onboardingSteps: OnboardingStep[] = [
  {
    id: "welcome",
    title: "SolarTracker Pro",
    subtitle: "Révolution Solaire Intelligente",
    description: "Bienvenue dans l'ère du suivi solaire nouvelle génération - où l'intelligence artificielle rencontre l'énergie durable",
    icon: Sun,
    primaryColor: "text-amber-500",
    secondaryColor: "text-orange-400",
    accentColor: "text-yellow-300",
    gradient: "from-amber-500 via-orange-500 to-yellow-400",
    bgGradient: "from-amber-500/15 via-orange-500/10 to-yellow-400/20",
    glowGradient: "from-amber-500/40 via-orange-500/30 to-yellow-400/50",
    animation: "animate-solar-orbital",
    duration: 6000,
    features: [
      { 
        title: "Vision Temps Réel", 
        desc: "Surveillance milliseconde par milliseconde avec mise à jour toutes les 500ms", 
        icon: Zap,
        delay: 100,
        stats: "99.9% Uptime"
      },
      { 
        title: "Cerveau IA", 
        desc: "Algorithmes auto-apprenants qui s'adaptent aux conditions météorologiques", 
        icon: Cpu,
        delay: 200,
        stats: "35% Plus efficace"
      },
      { 
        title: "Univers 3D", 
        desc: "Interface holographique immersive avec réalité augmentée intégrée", 
        icon: Globe,
        delay: 300,
        stats: "360° Vue"
      }
    ]
  },
  {
    id: "sensors",
    title: "Réseau de Capteurs",
    subtitle: "Précision Nanométrique",
    description: "Notre réseau de capteurs hypersensibles capture chaque rayon solaire avec une précision inégalée",
    icon: Satellite,
    primaryColor: "text-cyan-500",
    secondaryColor: "text-blue-400",
    accentColor: "text-sky-300",
    gradient: "from-cyan-500 via-blue-500 to-sky-400",
    bgGradient: "from-cyan-500/15 via-blue-500/10 to-sky-400/20",
    glowGradient: "from-cyan-500/40 via-blue-500/30 to-sky-400/50",
    animation: "animate-sensor-pulse",
    duration: 4000,
    features: [
      { 
        title: "Capteur Alpha", 
        desc: "Détection ultraviolette avancée avec filtration spectrale", 
        icon: Target,
        delay: 100,
        stats: "0.001° Précision"
      },
      { 
        title: "Capteur Bêta", 
        desc: "Mesure infrarouge pour l'optimisation thermique", 
        icon: Activity,
        delay: 200,
        stats: "±0.5°C Exact"
      },
      { 
        title: "Capteur Gamma", 
        desc: "Analyse multispectrale complète du spectre solaire", 
        icon: Gauge,
        delay: 300,
        stats: "12 Bandes"
      }
    ]
  },
  {
    id: "control",
    title: "Centre de Commande",
    subtitle: "Maîtrise Totale",
    description: "Prenez le contrôle absolu de votre installation avec des outils de gestion avancés",
    icon: Settings,
    primaryColor: "text-emerald-500",
    secondaryColor: "text-green-400",
    accentColor: "text-lime-300",
    gradient: "from-emerald-500 via-green-500 to-lime-400",
    bgGradient: "from-emerald-500/15 via-green-500/10 to-lime-400/20",
    glowGradient: "from-emerald-500/40 via-green-500/30 to-lime-400/50",
    animation: "animate-control-rotate",
    duration: 8000,
    features: [
      { 
        title: "Pilotage Auto", 
        desc: "Navigation autonome avec évitement d'obstacles intelligent", 
        icon: Sparkles,
        delay: 100,
        stats: "100% Automatique"
      },
      { 
        title: "Contrôle Manuel Expert", 
        desc: "Réglage chirurgical avec précision sub-angulaire", 
        icon: Settings,
        delay: 200,
        stats: "0.01° Résolution"
      },
      { 
        title: "Système de Secours", 
        desc: "Protocoles de sécurité et repositionnement d'urgence", 
        icon: ShieldCheck,
        delay: 300,
        stats: "Triple Redondance"
      }
    ]
  },
  {
    id: "analytics",
    title: "Laboratoire de Données",
    subtitle: "Intelligence Prédictive",
    description: "Plongez dans l'analytique avancée avec machine learning et prédictions météorologiques",
    icon: BarChart3,
    primaryColor: "text-violet-500",
    secondaryColor: "text-purple-400",
    accentColor: "text-fuchsia-300",
    gradient: "from-violet-500 via-purple-500 to-fuchsia-400",
    bgGradient: "from-violet-500/15 via-purple-500/10 to-fuchsia-400/20",
    glowGradient: "from-violet-500/40 via-purple-500/30 to-fuchsia-400/50",
    animation: "animate-analytics-wave",
    duration: 5000,
    features: [
      { 
        title: "Visionnaire IA", 
        desc: "Prédictions de production sur 7 jours avec machine learning", 
        icon: TrendingUp,
        delay: 100,
        stats: "96% Précision"
      },
      { 
        title: "Météo Dynamique", 
        desc: "Intégration satellite et adaptation aux micro-climats", 
        icon: CloudLightning,
        delay: 200,
        stats: "15 Min d'Avance"
      },
      { 
        title: "Base de Connaissances", 
        desc: "Historique illimité avec analyse comparative", 
        icon: Database,
        delay: 300,
        stats: "10 Ans de Data"
      }
    ]
  },
  {
    id: "sustainability",
    title: "Éco-Système",
    subtitle: "Impact Planétaire",
    description: "Rejoignez la révolution verte avec des technologies qui transforment l'énergie solaire",
    icon: Leaf,
    primaryColor: "text-teal-500",
    secondaryColor: "text-emerald-400",
    accentColor: "text-green-300",
    gradient: "from-teal-500 via-emerald-500 to-green-400",
    bgGradient: "from-teal-500/15 via-emerald-500/10 to-green-400/20",
    glowGradient: "from-teal-500/40 via-emerald-500/30 to-green-400/50",
    animation: "animate-eco-pulse",
    duration: 7000,
    features: [
      { 
        title: "Impact Vert", 
        desc: "Compensation carbone et bilan écologique en temps réel", 
        icon: Leaf,
        delay: 100,
        stats: "12T CO2/an Évitée"
      },
      { 
        title: "Économies Smart", 
        desc: "Optimisation financière avec ROI calculé en direct", 
        icon: Battery,
        delay: 200,
        stats: "40% Économies"
      },
      { 
        title: "Communauté", 
        desc: "Réseau global de partage de données et meilleures pratiques", 
        icon: Users,
        delay: 300,
        stats: "50K Utilisateurs"
      }
    ]
  }
];

const Onboarding = ({ onComplete }: OnboardingProps) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isVisible, setIsVisible] = useState(true);
  const [isAnimating, setIsAnimating] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleNext = useCallback(() => {
    if (isAnimating) return;
    
    setIsAnimating(true);
    if (currentStep < onboardingSteps.length - 1) {
      setTimeout(() => {
        setCurrentStep(currentStep + 1);
        setIsAnimating(false);
      }, 500);
    } else {
      handleComplete();
    }
  }, [currentStep, isAnimating]);

  const handlePrev = useCallback(() => {
    if (isAnimating || currentStep === 0) return;
    
    setIsAnimating(true);
    setTimeout(() => {
      setCurrentStep(currentStep - 1);
      setIsAnimating(false);
    }, 500);
  }, [currentStep, isAnimating]);

  const handleComplete = useCallback(() => {
    setIsVisible(false);
    setTimeout(() => {
      localStorage.setItem("solartracker-onboarding-completed", "true");
      onComplete();
    }, 800);
  }, [onComplete]);

  const handleSkip = useCallback(() => {
    handleComplete();
  }, [handleComplete]);

  const handleStepClick = useCallback((index: number) => {
    if (isAnimating || index === currentStep) return;
    setIsAnimating(true);
    setTimeout(() => {
      setCurrentStep(index);
      setIsAnimating(false);
    }, 500);
  }, [currentStep, isAnimating]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'Escape') handleSkip();
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [handleNext, handlePrev, handleSkip]);

  const step = onboardingSteps[currentStep];
  const Icon = step.icon;
  const progress = ((currentStep + 1) / onboardingSteps.length) * 100;

  // Enhanced animations
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      @keyframes solar-orbital {
        0% { transform: rotate(0deg) scale(1); }
        50% { transform: rotate(180deg) scale(1.05); }
        100% { transform: rotate(360deg) scale(1); }
      }
      @keyframes sensor-pulse {
        0%, 100% { transform: scale(1); opacity: 1; }
        50% { transform: scale(1.05); opacity: 0.9; }
      }
      @keyframes control-rotate {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }
      @keyframes analytics-wave {
        0%, 100% { transform: translateY(0px); }
        50% { transform: translateY(-5px); }
      }
      @keyframes eco-pulse {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.02); }
      }
      @keyframes particle-float {
        0%, 100% { transform: translateY(0px) translateX(0px); }
        50% { transform: translateY(-10px) translateX(5px); }
      }
      @keyframes gradient-shift {
        0% { background-position: 0% 50%; }
        50% { background-position: 100% 50%; }
        100% { background-position: 0% 50%; }
      }
      .animate-solar-orbital { animation: solar-orbital 8s ease-in-out infinite; }
      .animate-sensor-pulse { animation: sensor-pulse 4s ease-in-out infinite; }
      .animate-control-rotate { animation: control-rotate 12s linear infinite; }
      .animate-analytics-wave { animation: analytics-wave 5s ease-in-out infinite; }
      .animate-eco-pulse { animation: eco-pulse 6s ease-in-out infinite; }
      .animate-particle-float { animation: particle-float 6s ease-in-out infinite; }
      .animate-gradient-shift { 
        background-size: 200% 200%;
        animation: gradient-shift 15s ease infinite;
      }
    `;
    document.head.appendChild(style);
    return () => { document.head.removeChild(style); };
  }, []);

  if (!isVisible || !mounted) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-sm flex items-center justify-center p-4 overflow-hidden">
      {/* Background avec zoom normal */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Gradient background */}
        <div className={cn(
          "absolute inset-0 animate-gradient-shift transition-all duration-2000",
          `bg-gradient-to-br ${step.bgGradient}`
        )} />

        {/* Particules flottantes */}
        {[...Array(15)].map((_, i) => (
          <div
            key={i}
            className={cn(
              "absolute rounded-full animate-particle-float opacity-40",
              i % 5 === 0 ? "w-2 h-2 bg-amber-500/30" :
              i % 5 === 1 ? "w-1.5 h-1.5 bg-cyan-500/40" :
              i % 5 === 2 ? "w-1 h-1 bg-emerald-500/50" :
              i % 5 === 3 ? "w-2 h-2 bg-violet-500/40" :
              "w-1 h-1 bg-teal-500/50"
            )}
            style={{
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 6}s`,
              animationDuration: `${4 + Math.random() * 4}s`,
            }}
          />
        ))}
      </div>

      {/* Container principal avec taille contrôlée */}
      <div className="relative w-full max-w-4xl mx-auto">
       <Card
  className={cn(
    "relative z-10 w-full max-w-7xl max-h-[700px] bg-slate-900/80 border-2 border-white/10 shadow-2xl backdrop-blur-2xl overflow-hidden transform transition-all duration-700",
    "hover:border-white/20 hover:shadow-3xl",
    isAnimating ? "scale-95 opacity-50 blur-sm" : "scale-100 opacity-100 blur-0"
  )}
>

          {/* Bordure animée */}
          <div className={cn(
            "absolute inset-0 rounded-2xl opacity-30 animate-pulse",
            `bg-gradient-to-r ${step.gradient}`
          )} />
          <div className="absolute inset-[1px] rounded-2xl bg-slate-900/95" />

          {/* Header */}
          <div className="relative z-20 p-6 pb-0">
            <div className="flex items-center justify-between mb-6">
              {/* Logo */}
              <div className="flex items-center gap-2">
                <div className={cn(
                  "p-1.5 rounded-lg shadow-lg",
                  `bg-gradient-to-br ${step.gradient}`
                )}>
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <span className="text-lg font-bold text-white tracking-tight">
                  SOLARTRACKER
                </span>
              </div>

              {/* Bouton fermer */}
              <Button
                variant="ghost"
                size="icon"
                onClick={handleSkip}
                className="h-8 w-8 rounded-lg hover:bg-red-500/20 hover:text-red-400 transition-all duration-300 border border-white/10"
              >
                <X className="w-3 h-3" />
              </Button>
            </div>

            {/* Barre de progression */}
            <div className="mb-8 space-y-3">
              <div className="flex justify-between items-center text-xs">
                <span className="font-medium text-slate-400">
                  Étape {currentStep + 1}/{onboardingSteps.length}
                </span>
                <span className={cn(
                  "font-bold bg-clip-text text-transparent",
                  `bg-gradient-to-r ${step.gradient}`
                )}>
                  {Math.round(progress)}%
                </span>
              </div>
              <div className="relative h-2 bg-slate-800/50 rounded-full overflow-hidden">
                <div 
                  className={cn(
                    "h-full rounded-full transition-all duration-1000 ease-out",
                    `bg-gradient-to-r ${step.gradient}`
                  )}
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>

          {/* Contenu principal */}
          <div className="relative z-10 p-6 pt-0">
            <div className={cn(
              "transition-all duration-500 space-y-8",
              isAnimating ? "opacity-0 translate-y-4" : "opacity-100 translate-y-0"
            )}>
              {/* Section icône et titre */}
              <div className="text-center space-y-6">
                {/* Icône animée */}
                <div className="flex justify-center">
                  <div className="relative">
                    {/* Anneaux orbitaux */}
                    <div className="absolute inset-0">
                      {[...Array(2)].map((_, i) => (
                        <div
                          key={i}
                          className={cn(
                            "absolute rounded-full border animate-spin",
                            `border-${step.primaryColor.split('-')[1]}-${500 - i * 200}/20`
                          )}
                          style={{
                            width: `${120 + i * 60}px`,
                            height: `${120 + i * 60}px`,
                            top: `-${30 + i * 30}px`,
                            left: `-${30 + i * 30}px`,
                            animationDuration: `${10 + i * 3}s`,
                          }}
                        />
                      ))}
                    </div>

                    {/* Icône principale */}
                    <div className="relative">
                      <div className={cn(
                        "absolute inset-0 rounded-2xl blur-xl opacity-40 animate-pulse",
                        `bg-gradient-to-br ${step.glowGradient}`
                      )} />
                      
                      <div className={cn(
                        "relative p-6 rounded-2xl shadow-lg border border-white/20",
                        `bg-gradient-to-br ${step.gradient}`,
                        step.animation
                      )}>
                        <Icon className="w-16 h-16 text-white" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Titres */}
                <div className="space-y-3">
                  <h1 className={cn(
                    "text-3xl font-bold bg-clip-text text-transparent leading-tight",
                    `bg-gradient-to-r ${step.gradient}`
                  )}>
                    {step.title}
                  </h1>
                  <p className={cn(
                    "text-lg font-semibold bg-clip-text text-transparent",
                    `bg-gradient-to-r ${step.secondaryColor} ${step.accentColor}`
                  )}>
                    {step.subtitle}
                  </p>
                  <p className="text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>

              {/* Grille des fonctionnalités */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {step.features.map((feature, index) => {
                  const FeatureIcon = feature.icon;
                  return (
                    <Card
                      key={index}
                      className={cn(
                        "group relative p-4 bg-slate-800/50 border border-white/10 hover:border-white/30 transition-all duration-300 cursor-pointer backdrop-blur-sm",
                        "hover:scale-102 transform transition-transform"
                      )}
                      style={{ animationDelay: `${feature.delay}ms` }}
                    >
                      {/* Fond au survol */}
                      <div className={cn(
                        "absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10 rounded-lg",
                        `bg-gradient-to-br ${step.bgGradient}`
                      )} />

                      <div className="space-y-3 relative z-10">
                        {/* En-tête avec icône et stats */}
                        <div className="flex items-center justify-between">
                          <div className={cn(
                            "p-2 rounded-lg shadow-lg transition-all duration-300 group-hover:scale-110",
                            `bg-gradient-to-br ${step.gradient}`
                          )}>
                            <FeatureIcon className="w-4 h-4 text-white" />
                          </div>
                          {feature.stats && (
                            <span className={cn(
                              "text-xs font-bold bg-clip-text text-transparent px-2 py-1 rounded border border-white/10",
                              `bg-gradient-to-r ${step.gradient}`
                            )}>
                              {feature.stats}
                            </span>
                          )}
                        </div>

                        {/* Contenu */}
                        <div className="space-y-2">
                          <h3 className={cn(
                            "font-semibold text-sm transition-all duration-300",
                            "group-hover:bg-clip-text group-hover:text-transparent",
                            `group-hover:bg-gradient-to-r ${step.gradient}`
                          )}>
                            {feature.title}
                          </h3>
                          <p className="text-xs text-slate-300 leading-relaxed">
                            {feature.desc}
                          </p>
                        </div>
                      </div>

                      {/* Ligne de progression au survol */}
                      <div className={cn(
                        "absolute bottom-0 left-0 w-0 h-0.5 transition-all duration-300 group-hover:w-full",
                        `bg-gradient-to-r ${step.gradient}`
                      )} />
                    </Card>
                  );
                })}
              </div>
            </div>

            {/* Navigation */}
            <div className="flex items-center justify-between gap-4 pt-6 mt-6 border-t border-white/10">
              {/* Bouton précédent */}
              <Button
                variant="outline"
                onClick={handlePrev}
                disabled={currentStep === 0 || isAnimating}
                className="gap-2 px-4 py-3 text-sm font-medium disabled:opacity-30 transition-all duration-300 hover:scale-105 border border-white/10 hover:border-white/30 rounded-xl"
              >
                <ChevronLeft className="w-4 h-4" />
                Précédent
              </Button>

              {/* Indicateurs d'étape */}
              <div className="flex gap-2">
                {onboardingSteps.map((stepItem, index) => (
                  <button
                    key={stepItem.id}
                    onClick={() => handleStepClick(index)}
                    disabled={isAnimating}
                    className={cn(
                      "w-2 h-2 rounded-full transition-all duration-300 transform hover:scale-125 disabled:cursor-not-allowed",
                      index === currentStep
                        ? cn(
                            "scale-125 shadow-lg",
                            `bg-gradient-to-r ${step.gradient}`
                          )
                        : "bg-slate-600 hover:bg-slate-500"
                    )}
                  />
                ))}
              </div>

              {/* Boutons suivant/passer */}
              <div className="flex gap-3">
                {currentStep < onboardingSteps.length - 1 && (
                  <Button
                    variant="ghost"
                    onClick={handleSkip}
                    disabled={isAnimating}
                    className="text-slate-400 hover:text-slate-200 px-4 py-3 text-sm font-medium transition-all duration-300 hover:scale-105"
                  >
                    Passer
                  </Button>
                )}
                <Button
                  onClick={handleNext}
                  disabled={isAnimating}
                  className={cn(
                    "gap-2 px-6 py-3 text-sm font-bold text-white shadow-lg transform transition-all duration-300 hover:scale-105 disabled:opacity-50 rounded-xl",
                    `bg-gradient-to-r ${step.gradient} hover:shadow-xl border border-white/20`
                  )}
                >
                  {currentStep === onboardingSteps.length - 1 ? (
                    <>
                      <Sparkles className="w-4 h-4 animate-pulse" />
                      Commencer
                    </>
                  ) : (
                    <>
                      Suivant
                      <ChevronRight className="w-4 h-4" />
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="relative z-10 p-4 pt-2 border-t border-white/10">
            <div className="flex items-center justify-center gap-4 text-xs text-slate-400 flex-wrap">
              <span>🎯 Haute Précision</span>
              <span>•</span>
              <span>🚀 Technologie Avancée</span>
              <span>•</span>
              <span>🌍 Éco-Responsable</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Onboarding;