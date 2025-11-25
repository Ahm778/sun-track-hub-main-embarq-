// src/integrations/api/client.ts
import axios from 'axios';

const MYSQL_API_URL = 'http://localhost:3001/api';

export const mysqlApiClient = axios.create({
  baseURL: MYSQL_API_URL,
});

export interface SolarData {
  id: string;
  timestamp: string;
  
  // Données de position
  latitude?: number | null;
  longitude?: number | null;
  altitude?: number | null;
  azimuth?: number | null;
  
  // Données de performance
  efficiency?: number | null;
  temperature?: number | null;
  irradiance?: number | null;
  powerOutput?: number | null;
  
  // Données capteurs brutes
  accel_x?: number | null;
  accel_y?: number | null;
  accel_z?: number | null;
  humidity?: number | null;
  
  // Capteurs LDR
  ldr_north?: number | null;
  ldr_south?: number | null;
  ldr_east?: number | null;
  ldr_west?: number | null;

  // Données Servo
  servo_mode?: number | null;
  servo_roll?: number | null;
  servo_pitch?: number | null;
}