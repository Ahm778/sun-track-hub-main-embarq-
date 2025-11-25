// server-complet.ts
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { PrismaClient } from '@prisma/client';

const app = express();
const PORT = process.env.PORT || 3001;
const prisma = new PrismaClient();

// Middleware
app.use(helmet());
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:8080', 'http://10.239.213.157:5173'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// ==================== ROUTES SOLAR ====================

// GET toutes les données solaires
app.get('/api/solar', async (req, res) => {
  try {
    const solarData = await prisma.solarData.findMany({
      orderBy: { timestamp: 'desc' }
    });
    res.json(solarData);
  } catch (error) {
    console.error('Erreur récupération données solaires:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des données' });
  }
});

// POST nouvelles données solaires
app.post('/api/solar', async (req, res) => {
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
});

// GET statistiques solaires
app.get('/api/solar/stats', async (req, res) => {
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
});

// GET position optimale (LA ROUTE MANQUANTE !)
app.get('/api/solar/optimal-position', async (req, res) => {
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
      return res.json({
        optimalRoll: 0,
        optimalPitch: 0,
        ldrValues: { north: 0, south: 0, east: 0, west: 0 },
        message: 'Aucune donnée disponible'
      });
    }

    // Gestion des valeurs null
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
});

// ==================== ROUTES SERVO ====================

// POST commande servo directe (LA ROUTE MANQUANTE !)
app.post('/api/servo/direct', async (req, res) => {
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
      if (roll === undefined || pitch === undefined) {
        return res.status(400).json({
          success: false,
          error: 'Paramètres roll et pitch requis en mode manuel'
        });
      }
      command = `SERVO:MODE:1:${roll}:${pitch}`;
    } else {
      command = "SERVO:RESET";
    }

    console.log('🎯 Commande Servo Directe:', { command, mode, roll, pitch });

    // Logger la commande
    const servoLog = await prisma.servoCommand.create({
      data: {
        command: `DIRECT:${command}`,
        status: 'EXECUTED'
      }
    });

    res.json({
      success: true,
      command,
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
});

// POST commande servo générale
app.post('/api/servo/command', async (req, res) => {
  try {
    const { command } = req.body;

    if (!command) {
      return res.status(400).json({
        success: false,
        error: 'Commande manquante'
      });
    }

    console.log('🎯 Commande Servo reçue:', command);

    const servoLog = await prisma.servoCommand.create({
      data: {
        command,
        status: 'EXECUTED'
      }
    });

    res.json({
      success: true,
      message: `Commande envoyée: ${command}`,
      command: command,
      logId: servoLog.id,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ Erreur commande servo:', error);
    res.status(500).json({
      success: false,
      error: 'Erreur envoi commande servo'
    });
  }
});

// GET historique servo
app.get('/api/servo/history', async (req, res) => {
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
});

// GET statut servo
app.get('/api/servo/status', async (req, res) => {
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
});

// ==================== ROUTES GÉNÉRALES ====================

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    version: '2.0.0'
  });
});

// Route pour recevoir les données de l'ESP32
app.post('/api/esp32/data', async (req, res) => {
  try {
    const {
      accel_x, accel_y, accel_z,
      temperature, humidity,
      ldr_north, ldr_south, ldr_east, ldr_west,
      servo_mode, servo_roll, servo_pitch,
      irradiance, powerOutput, efficiency
    } = req.body;

    const solarData = await prisma.solarData.create({
      data: {
        accel_x, accel_y, accel_z,
        temperature, humidity,
        ldr_north, ldr_south, ldr_east, ldr_west,
        servo_mode, servo_roll, servo_pitch,
        irradiance, powerOutput, efficiency
      }
    });

    console.log('📡 Données ESP32 reçues:', solarData.id);
    
    res.json({
      success: true,
      message: 'Données enregistrées',
      id: solarData.id
    });

  } catch (error) {
    console.error('❌ Erreur réception données ESP32:', error);
    res.status(500).json({
      success: false,
      error: 'Erreur traitement données'
    });
  }
});

// Route de test pour générer des données simulées
app.post('/api/test/data', async (req, res) => {
  try {
    const testData = {
      accel_x: (Math.random() - 0.5) * 2,
      accel_y: (Math.random() - 0.5) * 2,
      accel_z: (Math.random() - 0.5) * 2,
      temperature: 20 + Math.random() * 15,
      humidity: 40 + Math.random() * 40,
      ldr_north: Math.floor(Math.random() * 1000),
      ldr_south: Math.floor(Math.random() * 1000),
      ldr_east: Math.floor(Math.random() * 1000),
      ldr_west: Math.floor(Math.random() * 1000),
      servo_mode: 0,
      servo_roll: 0,
      servo_pitch: 0,
      irradiance: 500 + Math.random() * 500,
      powerOutput: 50 + Math.random() * 50,
      efficiency: 0.7 + Math.random() * 0.3
    };

    const solarData = await prisma.solarData.create({
      data: testData
    });

    console.log('🧪 Données de test créées:', solarData.id);
    
    res.json({
      success: true,
      message: 'Données de test créées',
      data: solarData
    });

  } catch (error) {
    console.error('❌ Erreur création données test:', error);
    res.status(500).json({
      success: false,
      error: 'Erreur création données test'
    });
  }
});

// Route de débogage pour voir toutes les routes disponibles
app.get('/api/debug/routes', (req, res) => {
  const routes = [
    'GET  /api/health',
    'GET  /api/debug/routes',
    'GET  /api/solar',
    'POST /api/solar',
    'GET  /api/solar/stats',
    'GET  /api/solar/optimal-position',
    'POST /api/servo/command',
    'POST /api/servo/direct',
    'GET  /api/servo/history',
    'GET  /api/servo/status',
    'POST /api/esp32/data',
    'POST /api/test/data'
  ];
  
  res.json({
    message: 'Routes disponibles',
    routes: routes,
    timestamp: new Date().toISOString()
  });
});

// ==================== DÉMARRAGE SERVEUR ====================

app.listen(PORT, () => {
  console.log('='.repeat(60));
  console.log(`🚀 SERVEUR BACKEND DÉMARRÉ SUR LE PORT ${PORT}`);
  console.log('='.repeat(60));
  console.log('📡 URLs DISPONIBLES:');
  console.log(`   ✅ Health: http://localhost:${PORT}/api/health`);
  console.log(`   ✅ Debug Routes: http://localhost:${PORT}/api/debug/routes`);
  console.log(`   ✅ Solar Data: http://localhost:${PORT}/api/solar`);
  console.log(`   ✅ Optimal Position: http://localhost:${PORT}/api/solar/optimal-position`);
  console.log(`   ✅ Servo Direct: http://localhost:${PORT}/api/servo/direct`);
  console.log('='.repeat(60));
  console.log('🎯 Routes critiques ajoutées:');
  console.log('   • GET /api/solar/optimal-position ✅');
  console.log('   • POST /api/servo/direct ✅');
  console.log('='.repeat(60));
});