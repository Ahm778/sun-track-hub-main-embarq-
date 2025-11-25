// server/controllers/servoController.ts - COMPLET
import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const sendServoCommand = async (req: Request, res: Response) => {
  try {
    const { command } = req.body;

    if (!command) {
      return res.status(400).json({
        success: false,
        error: 'Commande manquante'
      });
    }

    console.log('🎯 Commande Servo reçue:', {
      command,
      timestamp: new Date().toISOString(),
      ip: req.ip
    });

    // Logger la commande
    const servoLog = await prisma.servoCommand.create({
      data: {
        command,
        status: 'SENT'
      }
    });

    // Simulation réponse ESP32
    const simulatedResponse = `ACK:${command}`;

    // Marquer comme exécuté
    await prisma.servoCommand.update({
      where: { id: servoLog.id },
      data: {
        status: 'EXECUTED',
        response: simulatedResponse
      }
    });

    res.json({
      success: true,
      message: `Commande envoyée: ${command}`,
      command: command,
      response: simulatedResponse,
      logId: servoLog.id,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ Erreur commande servo:', error);
    
    try {
      await prisma.servoCommand.create({
        data: {
          command: req.body.command || 'UNKNOWN',
          status: 'ERROR',
          response: error instanceof Error ? error.message : 'Unknown error'
        }
      });
    } catch (dbError) {
      console.error('❌ Impossible de logger l erreur:', dbError);
    }

    res.status(500).json({
      success: false,
      error: 'Erreur envoi commande servo',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

export const sendDirectServoCommand = async (req: Request, res: Response) => {
  try {
    const { mode, roll, pitch } = req.body;

    if (mode === undefined) {
      return res.status(400).json({
        success: false,
        error: 'Paramètre mode manquant'
      });
    }

    let command = "";
    if (mode === 0) {
      command = "SERVO:MODE:0"; // Mode auto
    } else if (mode === 1) {
      // Validation des paramètres en mode manuel
      if (roll === undefined || pitch === undefined) {
        return res.status(400).json({
          success: false,
          error: 'Paramètres roll et pitch requis en mode manuel'
        });
      }
      command = `SERVO:MODE:1:${roll}:${pitch}`; // Mode manuel avec position
    } else {
      command = "SERVO:RESET";
    }

    console.log('🎯 Commande Servo Directe:', {
      command,
      mode,
      roll,
      pitch,
      timestamp: new Date().toISOString()
    });

    // Logger la commande
    const servoLog = await prisma.servoCommand.create({
      data: {
        command: `DIRECT:${command}`,
        status: 'SENT'
      }
    });

    // Simulation réponse ESP32
    const simulatedResponse = `ACK:${command}`;

    await prisma.servoCommand.update({
      where: { id: servoLog.id },
      data: {
        status: 'EXECUTED', 
        response: simulatedResponse
      }
    });

    res.json({
      success: true,
      command,
      response: simulatedResponse,
      message: "Commande directe envoyée à l'ESP32",
      logId: servoLog.id
    });

  } catch (error) {
    console.error('❌ Erreur commande directe servo:', error);
    res.status(500).json({
      success: false,
      error: 'Erreur envoi commande directe'
    });
  }
};

export const getServoHistory = async (req: Request, res: Response) => {
  try {
    const commands = await prisma.servoCommand.findMany({
      orderBy: { timestamp: 'desc' },
      take: 50
    });

    res.json({
      success: true,
      commands,
      total: commands.length
    });
  } catch (error) {
    console.error('❌ Erreur historique servo:', error);
    res.status(500).json({
      success: false,
      error: 'Erreur récupération historique'
    });
  }
};

export const getServoStatus = async (req: Request, res: Response) => {
  try {
    const latestData = await prisma.solarData.findFirst({
      orderBy: { timestamp: 'desc' },
      select: {
        servo_mode: true,
        servo_roll: true,
        servo_pitch: true,
        timestamp: true
      }
    });

    const recentCommands = await prisma.servoCommand.findMany({
      orderBy: { timestamp: 'desc' },
      take: 10
    });

    res.json({
      success: true,
      currentStatus: latestData,
      recentCommands,
      servoConnected: latestData !== null
    });
  } catch (error) {
    console.error('❌ Erreur statut servo:', error);
    res.status(500).json({
      success: false,
      error: 'Erreur récupération statut'
    });
  }
};

export const getServoDebug = async (req: Request, res: Response) => {
  try {
    // Dernières données des capteurs avec info servo
    const latestSensorData = await prisma.solarData.findMany({
      orderBy: { timestamp: 'desc' },
      take: 10,
      select: {
        timestamp: true,
        servo_mode: true,
        servo_roll: true, 
        servo_pitch: true,
        ldr_north: true,
        ldr_south: true,
        ldr_east: true,
        ldr_west: true
      }
    });

    // Statistiques commandes
    const commandStats = await prisma.servoCommand.groupBy({
      by: ['status'],
      _count: {
        status: true
      }
    });

    res.json({
      success: true,
      sensorData: latestSensorData,
      commandStats,
      totalCommands: await prisma.servoCommand.count(),
      debugInfo: {
        serverTime: new Date().toISOString(),
        apiVersion: '2.0.0',
        features: ['direct-control', 'ldr-tracking', 'real-time-monitoring']
      }
    });
  } catch (error) {
    console.error('❌ Erreur debug servo:', error);
    res.status(500).json({
      success: false,
      error: 'Erreur récupération debug'
    });
  }
};