// routes/userRoutes.js
import express from "express";
import {
    getUserProfile,
    getUserFavorites,
    toggleFavorite,
    getUserRecipes
} from "../controllers/userController.js";

const router = express.Router();

router.get("/:id/profile", getUserProfile);
router.get("/:id/favorites", getUserFavorites);
router.post("/:id/favorites", toggleFavorite);
router.get("/:id/recipes", getUserRecipes);

export default router;
