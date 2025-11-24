// routes/recipeRoutes.js
const express = require("express");
const router = express.Router();
const recipeController = require("../controllers/recipeController");

router.get("/recipes", recipeController.getAllRecipes);
router.get("/recipes/:id", recipeController.getRecipeById);
router.get("/search", recipeController.searchByTitle);
router.get("/ingredients", recipeController.searchByIngredient);
router.get("/recipes-html", recipeController.getRecipesHTML);

module.exports = router;
