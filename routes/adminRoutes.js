// routes/adminRoutes.js

import express from 'express';
import {
    getAllUsers as getUsers,
    lockUser,
    unlockUser,
    deleteUser,
    getAllRecipesForAdmin as getRecipes,
    approveRecipe,
    rejectRecipe,
    deleteRecipe,
    getPendingRecipes
} from '../controllers/adminControllers.js';
import { protect, admin } from '../Middleware/auth.js';

const router = express.Router();


router.get("/users", protect, admin, getUsers);
router.put("/users/:id/lock", protect, admin, lockUser);
router.put("/users/:id/unlock", protect, admin, unlockUser);
router.delete("/users/:id", protect, admin, deleteUser);
router.get("/recipes", protect, admin, getRecipes);
router.get("/recipes/pending", protect, admin, getPendingRecipes);
router.put("/recipes/:id/approve", protect, admin, approveRecipe);
router.put("/recipes/:id/reject", protect, admin, rejectRecipe);
router.delete("/recipes/:id", protect, admin, deleteRecipe);

export default router;