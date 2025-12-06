// routes/userRoutes.js
import express from "express";
import {
    getUserProfile,
    getUserFavorites,
    toggleFavorite,
    getUserRecipes
} from "../controllers/userController.js";

const router = express.Router();

// GET /api/users/:id/profile
router.get("/:id/profile", getUserProfile);

// GET /api/users/:id/favorites
router.get("/:id/favorites", getUserFavorites);

// POST /api/users/:id/favorites (toggle)
router.post("/:id/favorites", toggleFavorite);

// GET /api/users/:id/recipes
router.get("/:id/recipes", getUserRecipes);

export default router;
