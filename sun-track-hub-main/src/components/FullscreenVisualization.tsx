// src/components/FullscreenVisualization.tsx
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import SolarPanelVisualization from "./SolarPanelVisualization";

interface FullscreenVisualizationProps {
  isOpen: boolean;
  onClose: () => void;
  pitch: number;
  roll: number;
  luminosity: {
    north: number;
    south: number;
    east: number;
    west: number;
  };
  temperature?: number;
  humidity?: number;
  powerOutput?: number;
  efficiency?: number;
  isLoading?: boolean;
}

const FullscreenVisualization = ({ 
  isOpen, 
  onClose, 
  pitch, 
  roll, 
  luminosity,
  temperature,
  humidity,
  powerOutput,
  efficiency,
  isLoading = false
}: FullscreenVisualizationProps) => {
  // Bloque le scroll uniquement quand le fullscreen est ouvert
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    }
    
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleClose = () => {
    onClose();
    document.body.style.overflow = 'unset';
  };

  return (
    <div className="fixed inset-0 z-[9999] bg-background">
      {/* Bouton fermer */}
      <Button
        variant="secondary"
        size="icon"
        onClick={handleClose}
        className="absolute top-6 right-6 z-[10000] w-12 h-12 rounded-full bg-background/80 backdrop-blur-sm border-2 border-border hover:bg-background hover:scale-110 transition-transform duration-200"
      >
        <X className="w-6 h-6" />
      </Button>

      {/* Contenu principal centré */}
      <div className="w-full h-full flex items-center justify-center p-4">
        <div className="w-full max-w-7xl h-full max-h-[95vh] scale-100">
          <SolarPanelVisualization
            pitch={pitch}
            roll={roll}
            luminosity={luminosity}
            temperature={temperature}
            humidity={humidity}
            powerOutput={powerOutput}
            efficiency={efficiency}
            isLoading={isLoading}
          />
        </div>
      </div>
    </div>
  );
};

export default FullscreenVisualization;