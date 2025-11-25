// controllers/userController.js
import User from "../models/User.js";
import Recipe from "../models/Recipe.js";

// 🔹 Lấy thông tin profile của user theo id
export const getUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select("-password");
        if (!user) return res.status(404).json({ message: "User not found" });
        res.json(user);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// 🔹 Lấy danh sách favorites của user
export const getUserFavorites = async (req, res) => {
    try {
        const user = await User.findById(req.params.id).populate("favorites");
        if (!user) return res.status(404).json({ message: "User not found" });
        res.json(user.favorites);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// 🔹 Thêm hoặc xóa recipe khỏi favorites
export const toggleFavorite = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ message: "User not found" });

        const { recipeId } = req.body;
        if (!recipeId) return res.status(400).json({ message: "Recipe ID required" });

        const index = user.favorites.indexOf(recipeId);
        if (index === -1) {
            // thêm vào favorites
            user.favorites.push(recipeId);
        } else {
            // xóa khỏi favorites
            user.favorites.splice(index, 1);
        }

        await user.save();
        res.json(user.favorites);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// 🔹 Lấy danh sách recipe của user
export const getUserRecipes = async (req, res) => {
    try {
        const recipes = await Recipe.find({ author: req.params.id });
        res.json(recipes);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
