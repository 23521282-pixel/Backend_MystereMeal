// controllers/recipeController.js

import Recipe from "../models/Recipe.js";
import mongoose from 'mongoose'; // Cần thiết để kiểm tra ObjectId

/**
 * Lấy danh sách công thức (View Public/Internal)
 * Chỉ loại trừ các công thức bị 'rejected', hiển thị cả 'approved' và 'pending'.
 * ROUTE: GET /api/recipes
 */
// controllers/recipeController.js (CHỈ DÙNG ĐỂ TEST)

export const getAllRecipes = async (req, res) => {
    console.log("➡️ [LOG] Running FINAL TEST Query...");

    try {
        // TÌM TẤT CẢ TÀI LIỆU, KHÔNG LỌC
        const recipes = await Recipe.find({});

        console.log(`✅ [LOG] Query success. FOUND A TOTAL OF ${recipes.length} DOCUMENTS.`);

        res.status(200).json({
            count: recipes.length,
            statusOfFirstRecipe: recipes.length > 0 ? recipes[0].status : "N/A",
            recipes: recipes
        });

    } catch (err) {
        console.error("❌ [ERROR] CRASH:", err.message);
        res.status(500).json({ message: 'Final test failed.' });
    }
};

/**
 * Lấy chi tiết công thức bằng ID (Public View - Chỉ Approved)
 * ROUTE: GET /api/recipes/:id
 */
export const getRecipeById = async (req, res) => {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: "Invalid ID format" });
    }

    try {
        // Lọc theo ID VÀ trạng thái 'approved'
        const recipe = await Recipe.findOne({ _id: id, status: 'approved' });

        if (!recipe) {
            return res.status(404).json({ message: "Recipe not found or not yet approved" });
        }
        res.status(200).json(recipe);
    } catch (err) {
        console.error("Error retrieving recipe by ID:", err.message);
        res.status(500).json({ message: "Error processing request" });
    }
};

/**
 * Tìm kiếm theo tiêu đề (Public View - Chỉ Approved)
 * ROUTE: GET /api/recipes/search/title?q=query
 */
export const searchByTitle = async (req, res) => {
    const keyword = req.query.q || "";
    if (!keyword) return res.status(200).json([]);

    try {
        const recipes = await Recipe.find({
            status: 'approved',
            title: { $regex: keyword, $options: "i" }
        }).select('title cuisine rating image');

        res.status(200).json(recipes);
    } catch (err) {
        res.status(500).json({ message: "Error during title search", error: err.message });
    }
};

/**
 * Tìm kiếm theo nguyên liệu (Public View - Chỉ Approved)
 * ROUTE: GET /api/recipes/search/ingredient?q=query
 */
export const searchByIngredient = async (req, res) => {
    const ing = req.query.q || "";
    if (!ing) return res.status(200).json([]);

    try {
        const recipes = await Recipe.find({
            status: 'approved',
            ingredients: { $elemMatch: { $regex: ing, $options: "i" } }
        }).select('title cuisine ingredients image');

        res.status(200).json(recipes);
    } catch (err) {
        res.status(500).json({ message: "Error during ingredient search", error: err.message });
    }
};

/**
 * Trả về danh sách công thức dưới dạng HTML (Public View - Chỉ Approved)
 * ROUTE: GET /api/recipes/html/list
 */
export const getRecipesHTML = async (req, res) => {
    try {
        const recipes = await Recipe.find({ status: 'approved' })
            .select('title cuisine mealType image')
            .limit(100);

        const recipesWithImages = recipes.map(r => ({
            ...r._doc,
            imageURL: `/image/${r.image}.jpg`,
        }));

        res.render("recipes", { recipes: recipesWithImages });
    } catch (err) {
        console.error("Error rendering HTML:", err.message);
        res.status(500).send(`<h1>Error Loading Recipes</h1><p>${err.message}</p>`);
    }
};