// routes/adminRoutes.js
import express from 'express';
import {
    getUsers,
    lockUser,
    unlockUser,
    deleteUser,
    getRecipes,
    approveRecipe,
    rejectRecipe,
    deleteRecipe,
} from '../controllers/adminController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

/* ---------------- USERS ---------------- */

// Lấy danh sách tất cả user (chỉ admin)
router.get("/users", protect, admin, getUsers);

// Khóa tài khoản user
router.put("/users/:id/lock", protect, admin, lockUser);

// Mở khóa tài khoản user
router.put("/users/:id/unlock", protect, admin, unlockUser);

// Xóa user
router.delete("/users/:id", protect, admin, deleteUser);

/* ---------------- RECIPES ---------------- */

// Lấy tất cả recipe (chỉ admin)
router.get("/recipes", protect, admin, getRecipes);

// Duyệt recipe
router.put("/recipes/:id/approve", protect, admin, approveRecipe);

// Từ chối recipe
router.put("/recipes/:id/reject", protect, admin, rejectRecipe);

// Xóa recipe
router.delete("/recipes/:id", protect, admin, deleteRecipe);

export default router;
