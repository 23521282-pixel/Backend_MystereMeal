// controllers/userController.js
import User from "../models/user.js";
import Recipe from "../models/Recipe.js";

export const getUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select("-password");
        if (!user) return res.status(404).json({ message: "User not found" });
        res.json(user);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const getUserFavorites = async (req, res) => {
    try {
        const user = await User.findById(req.params.id).populate("favorites");
        if (!user) return res.status(404).json({ message: "User not found" });
        res.json(user.favorites);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const toggleFavorite = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ message: "User not found" });

        const { recipeId } = req.body;
        if (!recipeId) return res.status(400).json({ message: "Recipe ID required" });

        const index = user.favorites.indexOf(recipeId);
        if (index === -1) {
            user.favorites.push(recipeId);
        } else {
            user.favorites.splice(index, 1);
        }

        await user.save();
        res.json(user.favorites);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const getUserRecipes = async (req, res) => {
    try {
        const recipes = await Recipe.find({ author: req.params.id });
        res.json(recipes);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
