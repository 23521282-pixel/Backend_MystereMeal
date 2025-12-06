// controllers/recipeController.js
import Recipe from "../models/Recipe.js";

export const getAllRecipes = async (req, res) => {
    const recipes = await Recipe.find({}).limit(100);
    res.json(recipes);
};

export const getRecipeById = async (req, res) => {
    try {
        const recipe = await Recipe.findById(req.params.id);
        if (!recipe) return res.status(404).json({ message: "Not found" });
        res.json(recipe);
    } catch (err) {
        res.status(400).json({ message: "Invalid ID" });
    }
};

export const searchByTitle = async (req, res) => {
    const keyword = req.query.q || "";
    const recipes = await Recipe.find({
        Title: { $regex: keyword, $options: "i" }
    });
    res.json(recipes);
};

export const searchByIngredient = async (req, res) => {
    const ing = req.query.q || "";
    const recipes = await Recipe.find({
        Cleaned_Ingredients: { $regex: ing, $options: "i" }
    });
    res.json(recipes);
};

export const getRecipesHTML = async (req, res) => {
    const recipes = await Recipe.find({}).limit(100);

    const recipesWithImages = recipes.map(r => ({
        ...r._doc,
        imageURL: `/image/${r.Image_Name}.jpg`,
    }));

    res.render("recipes", { recipes: recipesWithImages });
};
