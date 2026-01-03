import express from 'express';
import {
  getProgressByEnrollment,
  getProgressByCourse,
  markLessonComplete,
  updateLessonNotes
} from '../controllers/progressController.js';
import { protect } from '../middleware/authMiddleware.js';
import { checkRole } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.get('/enrollment/:enrollmentId', protect, getProgressByEnrollment);
router.get('/course/:courseId', protect, checkRole('student'), getProgressByCourse);
router.post('/mark-complete', protect, checkRole('student'), markLessonComplete);
router.put('/:id/notes', protect, checkRole('student'), updateLessonNotes);

export default router;
