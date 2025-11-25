// controllers/recipeController.js
import Recipe from "../models/Recipe.js";
import User from "../models/User.js";

/* ---------------- PUBLIC CONTROLLERS ---------------- */

// Lấy tất cả recipe
export const getAllRecipes = async (req, res) => {
    try {
        const recipes = await Recipe.find();
        res.json(recipes);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Lấy recipe theo id
export const getRecipeById = async (req, res) => {
    try {
        const recipe = await Recipe.findById(req.params.id);
        if (!recipe) return res.status(404).json({ message: "Recipe not found" });
        res.json(recipe);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Tìm recipe theo title
export const searchByTitle = async (req, res) => {
    try {
        const { q } = req.query;
        const recipes = await Recipe.find({ title: { $regex: q, $options: "i" } });
        res.json(recipes);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Tìm recipe theo ingredient
export const searchByIngredient = async (req, res) => {
    try {
        const { q } = req.query;
        const recipes = await Recipe.find({ ingredients: { $regex: q, $options: "i" } });
        res.json(recipes);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Lấy recipe dạng HTML (giả sử trả về template string)
export const getRecipesHTML = async (req, res) => {
    try {
        const recipes = await Recipe.find();
        let html = "<h1>Recipes</h1><ul>";
        recipes.forEach(recipe => {
            html += `<li>${recipe.title} - ${recipe.cuisine}</li>`;
        });
        html += "</ul>";
        res.send(html);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

/* ---------------- PROTECTED CONTROLLERS ---------------- */

// Tạo mới recipe
export const createRecipe = async (req, res) => {
    try {
        const recipe = new Recipe({
            ...req.body,
            author: req.user._id,
        });
        await recipe.save();
        res.status(201).json(recipe);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Cập nhật recipe theo id
export const updateRecipe = async (req, res) => {
    try {
        const recipe = await Recipe.findById(req.params.id);
        if (!recipe) return res.status(404).json({ message: "Recipe not found" });

        // chỉ author mới có thể cập nhật
        if (recipe.author.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Not authorized" });
        }

        Object.assign(recipe, req.body);
        await recipe.save();
        res.json(recipe);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Xóa recipe theo id
export const deleteRecipe = async (req, res) => {
    try {
        const recipe = await Recipe.findById(req.params.id);
        if (!recipe) return res.status(404).json({ message: "Recipe not found" });

        // chỉ author mới có thể xóa
        if (recipe.author.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Not authorized" });
        }

        await recipe.remove();
        res.json({ message: "Recipe deleted" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Thêm comment vào recipe
export const addComment = async (req, res) => {
    try {
        const recipe = await Recipe.findById(req.params.id);
        if (!recipe) return res.status(404).json({ message: "Recipe not found" });

        const comment = {
            user: req.user._id,
            text: req.body.text,
            createdAt: new Date(),
        };

        recipe.comments.push(comment);
        await recipe.save();

        res.status(201).json(recipe.comments);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
