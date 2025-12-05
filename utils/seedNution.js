// seed/seedIngredientNutrition.js
import mongoose from 'mongoose';
import IngredientNutrition from '../models/IngredientNutrition.js';

const data = [
    { name: "Chicken breast", calories: 165, protein: 31, fat: 3.6, carbs: 0 },
    { name: "Egg", calories: 155, protein: 13, fat: 11, carbs: 1.1 },
    { name: "Olive oil", calories: 884, protein: 0, fat: 100, carbs: 0 },
    { name: "Rice", calories: 130, protein: 2.7, fat: 0.3, carbs: 28 },
    { name: "Butter", calories: 717, protein: 0.9, fat: 81, carbs: 0.1 },
    { name: "Sugar", calories: 387, protein: 0, fat: 0, carbs: 100 },
    { name: "Salt", calories: 0, protein: 0, fat: 0, carbs: 0 },
    { name: "Milk", calories: 42, protein: 3.4, fat: 1, carbs: 5 },
    { name: "Flour", calories: 364, protein: 10, fat: 1, carbs: 76 },
    { name: "Tomato", calories: 18, protein: 0.9, fat: 0.2, carbs: 3.9 },
    // ... thêm các nguyên liệu khác
];

async function seed() {
    await mongoose.connect('mongodb://localhost:27017/food_recipe/ingredient');
    await IngredientNutrition.deleteMany({});
    await IngredientNutrition.insertMany(data);
    console.log("IngredientNutrition seeded!");
    mongoose.disconnect();
}

seed();
