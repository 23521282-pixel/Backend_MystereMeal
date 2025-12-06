// routes/recipeRoutes.js
import express from "express";
import {
    getAllRecipes,
    getRecipeById,
    searchByTitle,
    searchByIngredient,
    getRecipesHTML
} from "../controllers/recipeController.js";

const router = express.Router();

// PUBLIC API
router.get("/", getAllRecipes);
router.get("/:id", getRecipeById);
router.get("/search/title", searchByTitle);
router.get("/search/ingredient", searchByIngredient);

// HTML preview
router.get("/html/list", getRecipesHTML);

export default router;
