import { Router } from 'express';
import { uploadDocument, getCaseDocuments, getAllDocuments, deleteDocument, updateDocument } from '../controllers/documentController';
import { authenticateToken } from '../middlewares/authMiddleware';
import { upload } from '../middlewares/uploadMiddleware';

const router = Router();
router.use(authenticateToken);

router.get('/', getAllDocuments);
// Dosya yüklerken "file" adında bir form-data alanı bekliyoruz
router.post('/', upload.single('file'), uploadDocument);

// Bir davanın dosyalarını gör
router.get('/case/:caseId', getCaseDocuments);
router.put('/:id', updateDocument); // <--- YENİ
router.delete('/:id', deleteDocument)

export default router;