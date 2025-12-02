// middlewares/recipeNutrition.js
import IngredientNutrition from '../models/IngredientNutrition.js';

// Middleware tính nutrition tự động
export const calculateNutrition = async function (next) {
    let totalCalories = 0, totalProtein = 0, totalFat = 0, totalCarbs = 0;

    for (const item of this.ingredients) {
        const { name, quantity } = parseIngredient(item);
        const nutri = await IngredientNutrition.findOne({ name: new RegExp(`^${name}$`, 'i') });
        if (!nutri) continue;

        const factor = quantity / 100; // dinh dưỡng theo 100g
        totalCalories += nutri.calories * factor;
        totalProtein += nutri.protein * factor;
        totalFat += nutri.fat * factor;
        totalCarbs += nutri.carbs * factor;
    }

    this.nutrition = {
        calories: Math.round(totalCalories),
        protein: Math.round(totalProtein),
        fat: Math.round(totalFat),
        carbs: Math.round(totalCarbs)
    };

    next();
};

// Hàm parse nguyên liệu
function parseIngredient(text) {
    const match = text.match(/([\d\.]+)\s*(g|kg|ml|l|pcs)?\s*(.*)/i);
    if (!match) return { name: text.trim(), quantity: 100 }; // default 100g
    let quantity = parseFloat(match[1]);
    const unit = match[2] ? match[2].toLowerCase() : 'g';
    const name = match[3].trim();
    if (unit === 'kg') quantity *= 1000;
    else if (unit === 'l') quantity *= 1000;
    else if (unit === 'pcs') quantity *= 100; // default 100g/pcs
    return { name, quantity };
}
