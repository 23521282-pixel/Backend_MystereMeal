// models/Recipe.js
import mongoose from 'mongoose';
import { calculateNutrition } from '../middlewares/recipeNutrition.js';

const recipeSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, 'Recipe title is required'],
            trim: true,
        },
        image: {
            // lưu file ID của GridFS
            type: mongoose.Schema.Types.ObjectId,
            ref: 'fs.files',
            default: null,
        },
        cuisine: {
            type: String,
            required: [true, 'Cuisine type is required'],
            trim: true,
        },
        mealType: {
            type: String,
            required: [true, 'Meal type is required'],
            enum: ['Breakfast', 'Lunch', 'Dinner', 'Snack', 'Dessert'],
        },
        difficulty: {
            type: String,
            required: [true, 'Difficulty level is required'],
            enum: ['Easy', 'Medium', 'Hard'],
        },
        time: {
            type: Number,
            required: [true, 'Cooking time is required'],
            min: 1,
        },
        rating: {
            type: Number,
            default: 0,
            min: 0,
            max: 5,
        },
        status: {
            type: String,
            enum: ['pending', 'approved', 'rejected'],
            default: 'approved',
        },
        ingredients: [
            {
                type: String,
                required: true,
                trim: true,
            },
        ],
        steps: [
            {
                type: String,
                required: true,
                trim: true,
            },
        ],
        nutrition: {
            calories: { type: Number, default: 0 },
            protein: { type: Number, default: 0 },
            fat: { type: Number, default: 0 },
            carbs: { type: Number, default: 0 },
        },
        tags: [
            {
                type: String,
                trim: true,
            },
        ],
        isVegetarian: {
            type: Boolean,
            default: false,
        },
        isVegan: {
            type: Boolean,
            default: false,
        },
        isGlutenFree: {
            type: Boolean,
            default: false,
        },
        author: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
        },
        comments: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'Comment',
            },
        ],
    },
    {
        timestamps: true,
    }
);

// Middleware: tự động tính nutrition trước khi save
recipeSchema.pre('save', calculateNutrition);

// Full-text search index
recipeSchema.index({ title: 'text', ingredients: 'text', tags: 'text', cuisine: 'text' });

// Optional compound index for filtering
recipeSchema.index({ cuisine: 1, mealType: 1, difficulty: 1 });

const Recipe = mongoose.model('Recipe', recipeSchema);

export default Recipe;
