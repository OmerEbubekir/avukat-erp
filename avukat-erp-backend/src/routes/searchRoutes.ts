import { Router } from 'express';
import { globalSearch } from '../controllers/searchController';
import { authenticateToken } from '../middlewares/authMiddleware';

const router = Router();
router.use(authenticateToken);

router.get('/', globalSearch); // GET /api/search?q=...

export default router;