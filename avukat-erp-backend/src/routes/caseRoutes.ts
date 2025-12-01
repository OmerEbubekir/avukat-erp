import { Router } from 'express';
import { createCase, getMyCases, getCaseDetail, updateCase, deleteCase } from '../controllers/caseController';
import { authenticateToken } from '../middlewares/authMiddleware';
import { generateCaseReport } from '../controllers/reportController';

const router = Router();

// Tüm rotalar korumalı
router.use(authenticateToken);

router.post('/', createCase);   // Dava oluştur
router.get('/', getMyCases);    // Tüm davaları listele
router.get('/:id', getCaseDetail);  // Tekil detay
router.put('/:id', updateCase);    // Güncelle
router.delete('/:id', deleteCase); // Sil
router.get('/:id/report', generateCaseReport);
export default router;