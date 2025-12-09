// File: adminControllers.js (Đã hoàn chỉnh và thống nhất)

import User from "../models/user.js";
import Recipe from "../models/Recipe.js";
import mongoose from 'mongoose';

// ----------------------------------------
// QUẢN TRỊ NGƯỜI DÙNG
// ----------------------------------------

export const getAllUsers = async (req, res) => {
    try {
        const users = await User.find().select("-password");
        res.status(200).json(users);
    } catch (err) {
        res.status(500).json({ message: 'Error retrieving users', error: err.message });
    }
};

export const lockUser = async (req, res) => {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'Invalid User ID' });
    try {
        const user = await User.findByIdAndUpdate(id, { isLocked: true }, { new: true }).select('-password');
        if (!user) return res.status(404).json({ message: 'User not found' });
        res.status(200).json({ message: "User account locked successfully", user });
    } catch (err) {
        res.status(500).json({ message: 'Error locking user account', error: err.message });
    }
};

export const unlockUser = async (req, res) => {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'Invalid User ID' });
    try {
        const user = await User.findByIdAndUpdate(id, { isLocked: false }, { new: true }).select('-password');
        if (!user) return res.status(404).json({ message: 'User not found' });
        res.status(200).json({ message: "User account unlocked successfully", user });
    } catch (err) {
        res.status(500).json({ message: 'Error unlocking user account', error: err.message });
    }
};

export const deleteUser = async (req, res) => {
    try {
        const deletedUser = await User.findByIdAndDelete(req.params.id);
        if (!deletedUser) return res.status(404).json({ message: "User not found" });
        res.status(200).json({ message: "User deleted successfully" });
    } catch (err) {
        res.status(500).json({ message: 'Error deleting user', error: err.message });
    }
};


// ----------------------------------------
// QUẢN TRỊ CÔNG THỨC
// ----------------------------------------

export const getAllRecipesForAdmin = async (req, res) => {
    try {
        const recipes = await Recipe.find();
        res.status(200).json(recipes);
    } catch (err) {
        res.status(500).json({ message: 'Error retrieving all recipes for admin', error: err.message });
    }
};

export const getPendingRecipes = async (req, res) => {
    try {
        const recipes = await Recipe.find({ status: 'pending' }).select('title cuisine mealType tags');
        res.status(200).json(recipes);
    } catch (err) {
        res.status(500).json({ message: 'Error retrieving pending recipes', error: err.message });
    }
};

export const approveRecipe = async (req, res) => {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'Invalid Recipe ID' });
    try {
        const recipe = await Recipe.findByIdAndUpdate(id, { status: 'approved' }, { new: true });
        if (!recipe) return res.status(404).json({ message: 'Recipe not found' });
        res.status(200).json({ message: "Recipe approved successfully", recipe });
    } catch (err) {
        res.status(500).json({ message: 'Error approving recipe', error: err.message });
    }
};

export const rejectRecipe = async (req, res) => {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'Invalid Recipe ID' });
    try {
        const recipe = await Recipe.findByIdAndUpdate(id, { status: 'rejected' }, { new: true });
        if (!recipe) return res.status(404).json({ message: 'Recipe not found' });
        res.status(200).json({ message: "Recipe rejected successfully", recipe });
    } catch (err) {
        res.status(500).json({ message: 'Error rejecting recipe', error: err.message });
    }
};

export const deleteRecipe = async (req, res) => {
    try {
        const deletedRecipe = await Recipe.findByIdAndDelete(req.params.id);
        if (!deletedRecipe) return res.status(404).json({ message: "Recipe not found" });
        res.status(200).json({ message: "Recipe deleted successfully" });
    } catch (err) {
        res.status(500).json({ message: 'Error deleting recipe', error: err.message });
    }
};