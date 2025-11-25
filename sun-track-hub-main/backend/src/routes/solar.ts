// src/routes/solar.ts
import { Router } from 'express';
import { 
  getAllSolarData, 
  createSolarData, 
  getSolarStats,
  calculateOptimalPosition
} from '../controllers/solarController.js';

const router = Router();

// Test route
router.get('/test', (req, res) => {
  res.json({ message: 'Solar routes working!' });
});

// Routes principales
router.get('/', getAllSolarData);
router.post('/', createSolarData);
router.get('/stats', getSolarStats);
router.get('/optimal-position', calculateOptimalPosition);

export default router;