import express from 'express';
import {
    getAllIngredientNutrition,
    getIngredientNutritionByName,
    calculateIngredientNutrition,
    calculateRecipeNutrition,
    createIngredientNutrition
} from '../controllers/ingredientsController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.get('/', getAllIngredientNutrition);
router.get('/:name', getIngredientNutritionByName);
router.post('/calculate', calculateIngredientNutrition);
router.post('/calculate-recipe', calculateRecipeNutrition);

// Admin routes
router.post('/create', protect, createIngredientNutrition);

export default router;
