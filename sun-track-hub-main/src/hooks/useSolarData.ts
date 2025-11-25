// src/hooks/useSolarData.ts - AJOUTER L'EXPORT MANQUANT
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { mysqlApiClient } from '../integrations/api/client';
import { useToast } from './use-toast';

export interface SolarData {
  id: string;
  timestamp: string;
  accel_x: number;
  accel_y: number;
  accel_z: number;
  ldr_north: number | null;
  ldr_south: number | null;
  ldr_east: number | null;
  ldr_west: number | null;
  temperature: number | null;
  humidity: number | null;
  servo_mode: number;
  servo_roll: number;
  servo_pitch: number;
  irradiance?: number;
  powerOutput?: number;
  efficiency?: number;
}

// CORRECTION MATHÉMATIQUE COMPLÈTE ADXL345
export const convertAccelToDegrees = (accelX: number, accelY: number, accelZ: number) => {
  // FORMULES CORRECTES pour conversion accéléromètre → angles
  // Pitch (inclinaison avant/arrière) = arctan(X / sqrt(Y² + Z²))
  // Roll (inclinaison gauche/droite) = arctan(Y / sqrt(X² + Z²))
  
  const pitch = Math.atan2(accelX, Math.sqrt(accelY * accelY + accelZ * accelZ)) * (180 / Math.PI);
  const roll = Math.atan2(accelY, Math.sqrt(accelX * accelX + accelZ * accelZ)) * (180 / Math.PI);
  
  // Normalisation entre -90° et 90°
  const normalizedPitch = Math.max(-90, Math.min(90, pitch));
  const normalizedRoll = Math.max(-90, Math.min(90, roll));
  
  return {
    pitch: normalizedPitch,
    roll: normalizedRoll,
    raw: { x: accelX, y: accelY, z: accelZ }
  };
};

// Version pour petits mouvements (amplification)
export const convertAccelToDegreesAmplified = (accelX: number, accelY: number, accelZ: number, factor: number = 3) => {
  // Amplification pour mieux visualiser les petits mouvements
  const amplifiedX = accelX * factor;
  const amplifiedY = accelY * factor;
  const amplifiedZ = accelZ * factor;
  
  return convertAccelToDegrees(amplifiedX, amplifiedY, amplifiedZ);
};

// Détection de mouvement - AJOUTER CET EXPORT MANQUANT
export const detectMovement = (accelX: number, accelY: number, accelZ: number) => {
  const magnitude = Math.sqrt(accelX * accelX + accelY * accelY + accelZ * accelZ);
  const movement = Math.abs(magnitude - 1.0); // Écart par rapport à 1g (repos)
  
  return {
    hasMovement: movement > 0.05,
    intensity: movement,
    magnitude,
    status: movement > 0.1 ? 'FORT' : movement > 0.02 ? 'FAIBLE' : 'STABLE'
  };
};

export const useSolarData = () => {
  return useQuery({
    queryKey: ['solarData'],
    queryFn: async (): Promise<SolarData[]> => {
      try {
        const response = await mysqlApiClient.get('/solar');
        const data = response.data;
        
        // DEBUG COMPLET avec conversion CORRECTE
        if (data && data.length > 0) {
          const latest = data[0];
          const { pitch, roll } = convertAccelToDegrees(latest.accel_x, latest.accel_y, latest.accel_z);
          const movement = detectMovement(latest.accel_x, latest.accel_y, latest.accel_z);
          
          console.log('🎯 ADXL345 CONVERSION CORRECTE:', {
            accel_x: latest.accel_x,
            accel_y: latest.accel_y, 
            accel_z: latest.accel_z,
            pitch_calculé: pitch.toFixed(1),
            roll_calculé: roll.toFixed(1),
            magnitude: movement.magnitude.toFixed(3),
            mouvement: movement.status,
            formules_utilisées: 'atan2(X/√(Y²+Z²)) • atan2(Y/√(X²+Z²))'
          });
        }
        
        return data;
      } catch (error) {
        console.error('❌ Erreur récupération données:', error);
        throw error;
      }
    },
    refetchInterval: 1000,
    staleTime: 500,
  });
};

export const useLatestSolarData = () => {
  return useQuery({
    queryKey: ['latestSolarData'],
    queryFn: async (): Promise<SolarData | null> => {
      try {
        const response = await mysqlApiClient.get('/solar');
        const data = response.data;
        const latest = data && data.length > 0 ? data[0] : null;
        
        if (latest) {
          const { pitch, roll } = convertAccelToDegreesAmplified(latest.accel_x, latest.accel_y, latest.accel_z);
          const movement = detectMovement(latest.accel_x, latest.accel_y, latest.accel_z);
          
          console.log('📊 DERNIÈRE DONNÉE CONVERTIE:', {
            x: latest.accel_x,
            y: latest.accel_y,
            z: latest.accel_z,
            conversion: `Pitch:${pitch.toFixed(1)}° Roll:${roll.toFixed(1)}°`,
            mouvement: movement.status,
            magnitude: movement.magnitude.toFixed(3)
          });
        }
        
        return latest;
      } catch (error) {
        console.error('❌ Erreur récupération dernière donnée:', error);
        return null;
      }
    },
    refetchInterval: 1000,
    staleTime: 300,
  });
};

export const useDirectServoCommand = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async (data: { mode: number; roll?: number; pitch?: number }) => {
      const response = await mysqlApiClient.post('/servo/direct', data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['solarData'] });
      queryClient.invalidateQueries({ queryKey: ['latestSolarData'] });
    },
    onError: (error: any) => {
      console.error('❌ Erreur commande servo:', error);
      toast({
        title: "❌ Erreur envoi",
        description: "Impossible d'envoyer la commande",
        variant: "destructive"
      });
    }
  });
};

// Hook pour la position en temps réel AVEC CONVERSION CORRECTE
export const useRealTimePosition = () => {
  const { data: latestData } = useLatestSolarData();

  if (!latestData) {
    return {
      pitch: 0,
      roll: 0,
      rawData: null,
      isLoading: true,
      debugInfo: {
        rawX: 0,
        rawY: 0,
        rawZ: 0,
        convertedPitch: 0,
        convertedRoll: 0,
        movement: 'STABLE'
      }
    };
  }

  const { pitch, roll } = convertAccelToDegreesAmplified(latestData.accel_x, latestData.accel_y, latestData.accel_z);
  const movement = detectMovement(latestData.accel_x, latestData.accel_y, latestData.accel_z);

  return {
    pitch,
    roll,
    rawData: latestData,
    isLoading: false,
    debugInfo: {
      rawX: latestData.accel_x,
      rawY: latestData.accel_y,
      rawZ: latestData.accel_z,
      convertedPitch: pitch,
      convertedRoll: roll,
      movement: movement.status,
      magnitude: movement.magnitude
    }
  };
};