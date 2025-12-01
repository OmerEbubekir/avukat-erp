import { Router } from 'express';
import { updateSettings, getProfile } from '../controllers/userController';
import { authenticateToken } from '../middlewares/authMiddleware';

const router = Router();

// Profil bilgilerini gör
router.get('/profile', authenticateToken, getProfile);

// Ayarları güncelle (Bildirim saati vb.)
router.put('/settings', authenticateToken, updateSettings);

export default router;