import { Wifi, WifiOff, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

interface ConnectionStatusProps {
  isConnected: boolean;
  lastUpdate?: Date;
}

const ConnectionStatus = ({ isConnected, lastUpdate }: ConnectionStatusProps) => {
  return (
    <div className={cn(
      "flex items-center gap-3 px-4 py-3 rounded-xl border transition-all duration-300",
      "backdrop-blur-sm",
      isConnected 
        ? "bg-emerald-50 border-emerald-200 text-emerald-700" 
        : "bg-rose-50 border-rose-200 text-rose-700"
    )}>
      <div className={cn(
        "p-2 rounded-lg",
        isConnected ? "bg-emerald-500" : "bg-rose-500"
      )}>
        {isConnected ? (
          <Wifi className="w-4 h-4 text-white" />
        ) : (
          <WifiOff className="w-4 h-4 text-white" />
        )}
      </div>
      
      <div className="flex flex-col">
        <span className="font-medium text-sm">
          {isConnected ? "Connecté" : "Déconnecté"}
        </span>
        {lastUpdate && isConnected && (
          <span className="text-xs opacity-70 flex items-center gap-1">
            <Clock className="w-3 h-3" />
            Dernière mise à jour: {lastUpdate.toLocaleTimeString()}
          </span>
        )}
      </div>
    </div>
  );
};

export default ConnectionStatus;