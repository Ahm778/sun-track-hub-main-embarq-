// server/controllers/solarController.ts - COMPLET
import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getAllSolarData = async (req: Request, res: Response) => {
  try {
    const solarData = await prisma.solarData.findMany({
      orderBy: { timestamp: 'desc' }
    });
    res.json(solarData);
  } catch (error) {
    console.error('Erreur récupération données solaires:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des données' });
  }
};

export const createSolarData = async (req: Request, res: Response) => {
  try {
    const {
      latitude, longitude, altitude, azimuth,
      efficiency, temperature, irradiance, powerOutput,
      accel_x, accel_y, accel_z, humidity,
      ldr_north, ldr_south, ldr_east, ldr_west,
      servo_mode, servo_roll, servo_pitch
    } = req.body;

    const solarData = await prisma.solarData.create({
      data: {
        latitude, longitude, altitude, azimuth,
        efficiency, temperature, irradiance, powerOutput,
        accel_x, accel_y, accel_z, humidity,
        ldr_north, ldr_south, ldr_east, ldr_west,
        servo_mode, servo_roll, servo_pitch
      }
    });

    console.log('✅ Données solaires sauvegardées:', solarData.id);
    res.status(201).json(solarData);
  } catch (error) {
    console.error('Erreur création données solaires:', error);
    res.status(500).json({ error: 'Erreur lors de la création' });
  }
};

export const getSolarStats = async (req: Request, res: Response) => {
  try {
    const totalRecords = await prisma.solarData.count();
    const latestRecord = await prisma.solarData.findFirst({
      orderBy: { timestamp: 'desc' }
    });

    res.json({
      totalRecords,
      latestRecord,
      hasRecentData: latestRecord ? 
        (new Date().getTime() - latestRecord.timestamp.getTime()) < 30000 : false
    });
  } catch (error) {
    console.error('Erreur statistiques solaires:', error);
    res.status(500).json({ error: 'Erreur lors du calcul des statistiques' });
  }
};

// Calcul position optimale basée sur LDR
export const calculateOptimalPosition = async (req: Request, res: Response) => {
  try {
    const latestData = await prisma.solarData.findFirst({
      orderBy: { timestamp: 'desc' },
      select: {
        ldr_north: true,
        ldr_south: true,
        ldr_east: true,
        ldr_west: true
      }
    });

    if (!latestData) {
      return res.status(404).json({ 
        error: 'Aucune donnée LDR disponible',
        optimalRoll: 0,
        optimalPitch: 0,
        ldrValues: { north: 0, south: 0, east: 0, west: 0 }
      });
    }

    // Gestion des valeurs null avec valeurs par défaut
    const ldr_north = latestData.ldr_north ?? 0;
    const ldr_south = latestData.ldr_south ?? 0;
    const ldr_east = latestData.ldr_east ?? 0;
    const ldr_west = latestData.ldr_west ?? 0;

    // Calcul de la position optimale
    const horizontalDiff = (ldr_east - ldr_west) / Math.max(ldr_east + ldr_west, 1);
    const verticalDiff = (ldr_north - ldr_south) / Math.max(ldr_north + ldr_south, 1);

    const optimalRoll = Math.round(horizontalDiff * 90);
    const optimalPitch = Math.round(verticalDiff * 90);

    res.json({
      optimalRoll,
      optimalPitch,
      ldrValues: {
        north: ldr_north,
        south: ldr_south,
        east: ldr_east,
        west: ldr_west
      },
      message: 'Position optimale calculée avec succès'
    });
  } catch (error) {
    console.error('Erreur calcul position optimale:', error);
    res.status(500).json({ 
      error: 'Erreur lors du calcul',
      optimalRoll: 0,
      optimalPitch: 0,
      ldrValues: { north: 0, south: 0, east: 0, west: 0 }
    });
  }
};