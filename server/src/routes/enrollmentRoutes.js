import express from 'express';
import {
  getMyEnrollments,
  getCourseStudents,
  enrollInCourse,
  dropCourse
} from '../controllers/enrollmentController.js';
import { protect } from '../middleware/authMiddleware.js';
import { checkRole } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.get('/my-enrollments', protect, checkRole('student'), getMyEnrollments);
router.get('/course/:courseId/students', protect, checkRole('instructor', 'admin'), getCourseStudents);
router.post('/enroll', protect, checkRole('student'), enrollInCourse);
router.delete('/:id', protect, dropCourse);

export default router;
