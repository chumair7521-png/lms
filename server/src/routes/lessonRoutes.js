import express from 'express';
import {
  getLessonsByCourse,
  getLessonById,
  createLesson,
  updateLesson,
  deleteLesson,
  toggleLessonPublish
} from '../controllers/lessonController.js';
import { protect } from '../middleware/authMiddleware.js';
import { checkRole } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.get('/course/:courseId', getLessonsByCourse);
router.get('/:id', getLessonById);
router.post('/', protect, checkRole('admin', 'instructor'), createLesson);
router.put('/:id', protect, checkRole('admin', 'instructor'), updateLesson);
router.delete('/:id', protect, checkRole('admin', 'instructor'), deleteLesson);
router.patch('/:id/publish', protect, checkRole('admin', 'instructor'), toggleLessonPublish);

export default router;
