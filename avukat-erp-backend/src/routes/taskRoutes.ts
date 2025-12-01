import { Router } from 'express';
import { createTask, deleteTask, getTasks, toggleTaskStatus, updateTask } from '../controllers/taskController';
import { authenticateToken } from '../middlewares/authMiddleware';

const router = Router();
router.use(authenticateToken);

router.post('/', createTask);
router.get('/', getTasks);             // YENİ: Listele
router.patch('/:id', toggleTaskStatus); // YENİ: Durum değiştir (PUT yerine PATCH daha doğru)
router.delete('/:id', deleteTask);      // YENİ: Sil
router.put('/:id', updateTask);
export default router;