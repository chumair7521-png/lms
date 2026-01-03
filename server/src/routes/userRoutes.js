import express from 'express';
import {
  createUser,
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
  changeUserRole
} from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';
import { checkRole } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.post('/', protect, checkRole('admin'), createUser);
router.get('/', protect, checkRole('admin'), getUsers);
router.get('/:id', protect, getUserById);
router.put('/:id', protect, updateUser);
router.delete('/:id', protect, checkRole('admin'), deleteUser);
router.patch('/:id/role', protect, checkRole('admin'), changeUserRole);

export default router;
