// routes/recipeRoutes.js
import express from 'express';
import {
    getAllRecipes,
    getRecipeById,
    searchByTitle,
    searchByIngredient,
    getRecipesHTML,
    createRecipe,
    updateRecipe,
    deleteRecipe,
    addComment,
} from '../controllers/recipeController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

/* ---------------- PUBLIC ROUTES ---------------- */

router.get("/recipes", getAllRecipes);
router.get("/recipes/:id", getRecipeById);
router.get("/search", searchByTitle);
router.get("/ingredients", searchByIngredient);
router.get("/recipes-html", getRecipesHTML);

/* ---------------- PROTECTED ROUTES ---------------- */

router.post("/recipes", protect, createRecipe);
router.put("/recipes/:id", protect, updateRecipe);
router.delete("/recipes/:id", protect, deleteRecipe);

router.post("/recipes/:id/comments", protect, addComment);

export default router;
