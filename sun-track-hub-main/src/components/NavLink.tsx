import { NavLink as RouterNavLink, NavLinkProps, useResolvedPath, useMatch } from "react-router-dom";
import { forwardRef, useState, useRef, useEffect } from "react";
import { cn } from "@/lib/utils";
import { LucideIcon, ChevronRight, Sparkles, Zap } from "lucide-react";

interface NavLinkCompatProps extends Omit<NavLinkProps, "className"> {
  className?: string;
  activeClassName?: string;
  pendingClassName?: string;
  icon?: LucideIcon;
  badge?: string | number;
  variant?: "default" | "primary" | "secondary" | "accent" | "premium";
  showActiveIndicator?: boolean;
  pulseActive?: boolean;
  glowEffect?: boolean;
  children?: React.ReactNode;
}

const NavLink = forwardRef<HTMLAnchorElement, NavLinkCompatProps>(
  ({ 
    className, 
    activeClassName, 
    pendingClassName, 
    to, 
    icon: Icon,
    badge,
    variant = "default",
    showActiveIndicator = true,
    pulseActive = true,
    glowEffect = true,
    children,
    ...props 
  }, ref) => {
    const [isHovered, setIsHovered] = useState(false);
    const [isActive, setIsActive] = useState(false);
    const [isPending, setIsPending] = useState(false);
    const linkRef = useRef<HTMLAnchorElement>(null);
    
    const resolved = useResolvedPath(to);
    const match = useMatch({ path: resolved.pathname, end: true });
    const isExactActive = Boolean(match);

    // Variant configurations
    const variantConfig = {
      default: {
        base: "text-slate-700 hover:text-slate-900",
        active: "text-sky-600 bg-sky-50/80 border-sky-200",
        hover: "hover:bg-slate-50/80 hover:border-slate-200",
        glow: "from-sky-200/40 to-blue-200/30",
        accent: "text-sky-600"
      },
      primary: {
        base: "text-slate-700 hover:text-slate-900",
        active: "text-blue-600 bg-blue-50/80 border-blue-200",
        hover: "hover:bg-blue-50/60 hover:border-blue-200",
        glow: "from-blue-200/40 to-indigo-200/30",
        accent: "text-blue-600"
      },
      secondary: {
        base: "text-slate-600 hover:text-slate-800",
        active: "text-emerald-600 bg-emerald-50/80 border-emerald-200",
        hover: "hover:bg-emerald-50/60 hover:border-emerald-200",
        glow: "from-emerald-200/40 to-green-200/30",
        accent: "text-emerald-600"
      },
      accent: {
        base: "text-slate-700 hover:text-slate-900",
        active: "text-amber-600 bg-amber-50/80 border-amber-200",
        hover: "hover:bg-amber-50/60 hover:border-amber-200",
        glow: "from-amber-200/40 to-orange-200/30",
        accent: "text-amber-600"
      },
      premium: {
        base: "text-slate-700 hover:text-slate-900",
        active: "text-purple-600 bg-purple-50/80 border-purple-200",
        hover: "hover:bg-purple-50/60 hover:border-purple-200",
        glow: "from-purple-200/40 to-pink-200/30",
        accent: "text-purple-600"
      }
    };

    const config = variantConfig[variant];

    return (
      <RouterNavLink
        ref={(node) => {
          if (typeof ref === 'function') {
            ref(node);
          } else if (ref) {
            ref.current = node;
          }
          linkRef.current = node;
        }}
        to={to}
        className={({ isActive, isPending }) => {
          setIsActive(isActive);
          setIsPending(isPending);
          
          return cn(
            // Base styles
            "relative group flex items-center gap-3 px-4 py-3 rounded-2xl",
            "border-2 border-transparent backdrop-blur-sm",
            "transition-all duration-500 ease-out",
            "font-semibold text-sm tracking-wide",
            
            // State-based styles
            isActive 
              ? cn(
                  "scale-105 shadow-lg",
                  config.active,
                  pulseActive && "animate-pulse-gentle",
                  glowEffect && "shadow-[0_0_20px_rgba(59,130,246,0.15)]"
                )
              : cn(config.base, config.hover),
            
            isPending && "opacity-60 scale-95",
            
            // Hover effects
            "hover:scale-105 hover:shadow-md",
            !isActive && "hover:translate-x-1",
            
            // Custom classes
            className,
            isActive && activeClassName,
            isPending && pendingClassName
          );
        }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        {...props}
      >
        {/* Background Glow Effect */}
        {glowEffect && isActive && (
          <div className={cn(
            "absolute inset-0 rounded-2xl blur-xl opacity-60 -z-10",
            "bg-gradient-to-r",
            config.glow
          )} />
        )}

        {/* Animated Border */}
        <div className={cn(
          "absolute inset-0 rounded-2xl border-2 border-transparent",
          "transition-all duration-500",
          isActive 
            ? cn("border-current/30", pulseActive && "animate-pulse-border")
            : isHovered && "border-current/10"
        )} />

        {/* Active Indicator */}
        {showActiveIndicator && isActive && (
          <>
            <div className={cn(
              "absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 rounded-r-full",
              "bg-gradient-to-b from-current to-current/60",
              "transition-all duration-500",
              pulseActive && "animate-pulse"
            )} />
            <div className="absolute -left-1 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-current animate-ping" />
          </>
        )}

        {/* Icon with Enhanced Effects */}
        {Icon && (
          <div className="relative">
            {/* Icon Background Glow */}
            {isActive && glowEffect && (
              <div className={cn(
                "absolute inset-0 rounded-xl blur-md opacity-40",
                "bg-gradient-to-br",
                config.glow
              )} />
            )}
            
            {/* Icon Container */}
            <div className={cn(
              "relative p-2 rounded-xl transition-all duration-500",
              "group-hover:scale-110 group-hover:rotate-6",
              isActive 
                ? cn(
                    "bg-gradient-to-br from-current to-current/80 text-white shadow-lg",
                    pulseActive && "animate-bounce-gentle"
                  )
                : "bg-white/50 text-slate-600 group-hover:bg-white/80"
            )}>
              <Icon className={cn(
                "w-4 h-4 transition-transform duration-300",
                isActive && "scale-110"
              )} />
              
              {/* Sparkle Effect for Active State */}
              {isActive && (
                <>
                  <Sparkles className="absolute -top-1 -right-1 w-3 h-3 text-white animate-ping" />
                  <Zap className="absolute -bottom-1 -left-1 w-2 h-2 text-white/80 animate-pulse" />
                </>
              )}
            </div>
          </div>
        )}

        {/* Link Content */}
        <span className={cn(
          "relative flex-1 transition-all duration-500",
          isActive && "font-bold scale-105"
        )}>
          {children}
          
          {/* Underline Effect */}
          <span className={cn(
            "absolute bottom-0 left-0 w-0 h-0.5 bg-current",
            "transition-all duration-500 ease-out",
            isActive ? "w-full opacity-100" : "group-hover:w-full opacity-50"
          )} />
        </span>

        {/* Badge */}
        {badge && (
          <span className={cn(
            "px-2 py-1 text-xs font-bold rounded-full min-w-6 text-center",
            "transition-all duration-500 transform",
            "group-hover:scale-110",
            isActive 
              ? "bg-current text-white shadow-lg" 
              : "bg-slate-200/60 text-slate-600 group-hover:bg-slate-300/60"
          )}>
            {badge}
          </span>
        )}

        {/* Hover Arrow */}
        {!isActive && (
          <ChevronRight className={cn(
            "w-4 h-4 text-slate-400 transition-all duration-500",
            "opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0",
            isHovered && "animate-bounce-horizontal"
          )} />
        )}

        {/* Active Checkmark */}
        {isActive && (
          <div className="relative">
            <div className="w-5 h-5 rounded-full bg-current text-white flex items-center justify-center">
              <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
            </div>
            <div className="absolute inset-0 rounded-full bg-current animate-ping" />
          </div>
        )}

        {/* Pending Loader */}
        {isPending && (
          <div className="flex space-x-1">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="w-1.5 h-1.5 bg-current rounded-full animate-bounce"
                style={{ animationDelay: `${i * 0.1}s` }}
              />
            ))}
          </div>
        )}

        {/* Ripple Effect on Click */}
        <div className={cn(
          "absolute inset-0 rounded-2xl bg-current/10",
          "opacity-0 scale-0 transition-all duration-300",
          "group-active:opacity-100 group-active:scale-100"
        )} />

        {/* Enhanced CSS Animations */}
        <style>
          {`
            @keyframes pulse-gentle {
              0%, 100% { opacity: 1; transform: scale(1); }
              50% { opacity: 0.9; transform: scale(1.02); }
            }
            @keyframes pulse-border {
              0%, 100% { border-color: currentColor; opacity: 0.3; }
              50% { border-color: currentColor; opacity: 0.6; }
            }
            @keyframes bounce-gentle {
              0%, 100% { transform: translateY(0px); }
              50% { transform: translateY(-2px); }
            }
            @keyframes bounce-horizontal {
              0%, 100% { transform: translateX(0px); }
              50% { transform: translateX(2px); }
            }
            .animate-pulse-gentle {
              animation: pulse-gentle 2s ease-in-out infinite;
            }
            .animate-pulse-border {
              animation: pulse-border 2s ease-in-out infinite;
            }
            .animate-bounce-gentle {
              animation: bounce-gentle 2s ease-in-out infinite;
            }
            .animate-bounce-horizontal {
              animation: bounce-horizontal 1s ease-in-out infinite;
            }
          `}
        </style>
      </RouterNavLink>
    );
  },
);

NavLink.displayName = "NavLink";

export { NavLink };