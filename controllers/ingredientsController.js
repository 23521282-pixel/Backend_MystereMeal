// controllers/ingredientsController.js
import Ingredient from "../models/IngredientNutrition.js";

export const importIngredient = async (req, res, next) => {
    try {
        const data = req.body;   // nhận JSON gửi từ client

        const newIngredient = await Ingredient.create(data);

        res.status(201).json({
            success: true,
            data: newIngredient
        });
    } catch (error) {
        next(error);
    }
};
