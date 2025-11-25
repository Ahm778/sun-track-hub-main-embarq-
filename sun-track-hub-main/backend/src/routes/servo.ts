// src/routes/servo.ts
import { Router } from 'express';
import { 
  sendServoCommand, 
  getServoHistory, 
  getServoStatus,
  sendDirectServoCommand,
  getServoDebug
} from '../controllers/servoController.js';

const router = Router();

// Test route
router.get('/test', (req, res) => {
  res.json({ message: 'Servo routes working!' });
});

// Routes principales
router.post('/command', sendServoCommand);
router.post('/direct', sendDirectServoCommand);
router.get('/history', getServoHistory);
router.get('/status', getServoStatus);
router.get('/debug', getServoDebug);

export default router;