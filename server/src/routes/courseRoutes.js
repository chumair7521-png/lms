import express from 'express';
import {
  getCourses,
  getMyCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  assignInstructor,
  togglePublish
} from '../controllers/courseController.js';
import { protect, optionalAuth } from '../middleware/authMiddleware.js';
import { checkRole } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.get('/', optionalAuth, getCourses);
router.get('/my-courses', protect, checkRole('instructor', 'admin'), getMyCourses);
router.get('/:id', optionalAuth, getCourseById);
router.post('/', protect, checkRole('admin', 'instructor'), createCourse);
router.put('/:id', protect, checkRole('admin', 'instructor'), updateCourse);
router.delete('/:id', protect, checkRole('admin', 'instructor'), deleteCourse);
router.patch('/:id/instructor', protect, checkRole('admin'), assignInstructor);
router.patch('/:id/publish', protect, checkRole('admin', 'instructor'), togglePublish);

export default router;
