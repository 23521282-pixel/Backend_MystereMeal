// controllers/recipeController.js
import Recipe    from "../models/Recipe.js";

exports.getAllRecipes = async (req, res) => {
    const recipes = await Recipe.find({}).limit(100);
    res.json(recipes);
};

exports.getRecipeById = async (req, res) => {
    try {
        const recipe = await Recipe.findById(req.params.id);
        if (!recipe) return res.status(404).json({ message: "Not found" });
        res.json(recipe);
    } catch (err) {
        res.status(400).json({ message: "Invalid ID" });
    }
};

exports.searchByTitle = async (req, res) => {
    const keyword = req.query.q || "";
    const recipes = await Recipe.find({
        Title: { $regex: keyword, $options: "i" }
    });
    res.json(recipes);
};

exports.searchByIngredient = async (req, res) => {
    const ing = req.query.q || "";
    const recipes = await Recipe.find({
        Cleaned_Ingredients: { $regex: ing, $options: "i" }
    });
    res.json(recipes);
};

exports.getRecipesHTML = async (req, res) => {
    const recipes = await Recipe.find({}).limit(100);

    const recipesWithImages = recipes.map(r => ({
        ...r._doc,
        imageURL: `/image/${r.Image_Name}.jpg`,
    }));

    res.render("recipes", { recipes: recipesWithImages });
};
