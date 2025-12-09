// routes/adminRoutes.js (ĐÃ SỬA)

import express from 'express';
import {
    // Đã đổi tên import để khớp với Controller
    getAllUsers as getUsers,          // getAllUsers  -> getUsers
    lockUser,
    unlockUser,
    deleteUser,
    getAllRecipesForAdmin as getRecipes, // getAllRecipesForAdmin -> getRecipes
    approveRecipe,
    rejectRecipe,
    deleteRecipe,
    getPendingRecipes // Bổ sung hàm pending
} from '../controllers/adminControllers.js';
import { protect, admin } from '../Middleware/auth.js';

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

// Lấy các recipe đang chờ duyệt
router.get("/recipes/pending", protect, admin, getPendingRecipes);

// Duyệt recipe
router.put("/recipes/:id/approve", protect, admin, approveRecipe);

// Từ chối recipe
router.put("/recipes/:id/reject", protect, admin, rejectRecipe);

// Xóa recipe
router.delete("/recipes/:id", protect, admin, deleteRecipe);

export default router;