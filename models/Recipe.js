import mongoose from 'mongoose';

const recipeSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, 'Recipe title is required'],
            trim: true,
        },
        image: {
            type: String,
            default: '',
        },
        cuisine: {
            type: String,
            required: [true, 'Cuisine type is required'],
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
        // --- CRITICAL FIX: STATUS DEFAULT CHANGED ---
        status: {
            type: String,
            enum: ['pending', 'approved', 'rejected'],
            default: 'pending', // FIX: Default is now 'pending' to require Admin approval workflow
        },
        // ------------------------------------------
        ingredients: [
            {
                type: String,
                required: true,
            },
        ],
        steps: [
            {
                type: String,
                required: true,
            },
        ],
        nutrition: {
            calories: { type: Number, default: 0 },
            protein: { type: Number, default: 0 },
            fat: { type: Number, default: 0 },
            carbs: { type: Number, default: 0 },
        },
        tags: [String],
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

function parseIngredient(text) {
    // Regex tìm: [Số lượng] [Đơn vị tùy chọn] [Tên nguyên liệu còn lại]
    const match = text.match(/([\d\.]+)\s*(g|kg|ml|l|tbsp|tsp|cup|piece|pcs|clove)?\s*(.*)/i);
    if (!match) return { name: text.trim(), quantity: 100, unit: 'g' }; // Mặc định 100g

    let quantity = parseFloat(match[1]);
    const unit = match[2] ? match[2].toLowerCase() : 'g';
    const name = match[3].trim();

    // Quy đổi đơn vị đơn giản về gram/mililit để tính toán
    if (unit === 'kg') quantity *= 1000;
    else if (unit === 'l') quantity *= 1000;

    // Lưu ý: Logic quy đổi phức tạp hơn nên nằm trong Controller,
    // nhưng đây là cách đơn giản hóa cho Hook Model.

    return { name, quantity, unit: unit.startsWith('g') ? 'g' : 'ml' };
}

// Pre-save hook để tự động tính toán dinh dưỡng trước khi lưu
recipeSchema.pre('save', async function (next) {
    // Chỉ chạy nếu ingredients được sửa đổi hoặc đây là tài liệu mới
    if (this.isModified('ingredients') || this.isNew) {
        let totalCalories = 0, totalProtein = 0, totalFat = 0, totalCarbs = 0;

        for (const item of this.ingredients) {
            const { name, quantity } = parseIngredient(item);

            // Tìm kiếm (case-insensitive)
            // LƯU Ý: Nếu tên trong công thức là số nhiều (eggs) và tên trong DB là số ít (egg),
            // logic này cần được tăng cường thêm (nhưng hiện tại tập trung vào tên chuẩn).
            const nutri = await IngredientNutrition.findOne({ name: new RegExp(`^${name}$`, 'i') });

            if (!nutri) continue;

            // Tính toán: quantity (đã quy đổi đơn giản) / 100 * dinh dưỡngPerUnit
            const factor = quantity / 100;

            // SỬA LỖI TÍNH TOÁN: Sử dụng các trường 'PerUnit'
            totalCalories += nutri.caloriesPerUnit * factor;
            totalProtein += nutri.proteinPerUnit * factor;
            totalFat += nutri.fatPerUnit * factor;
            totalCarbs += nutri.carbsPerUnit * factor;
        }

        this.nutrition = {
            calories: Math.round(totalCalories),
            protein: parseFloat(totalProtein.toFixed(1)), // Làm tròn 1 chữ số thập phân
            fat: parseFloat(totalFat.toFixed(1)),
            carbs: parseFloat(totalCarbs.toFixed(1))
        };
    }
    next();
});

const MODEL_NAME = 'Recipe';
// Tên Collection chính xác trong MongoDB Atlas
const COLLECTION_NAME = 'food_recipe';

// Thêm tham số thứ ba để chỉ định tên Collection
const Recipe = mongoose.models[MODEL_NAME] ||
    mongoose.model(MODEL_NAME, recipeSchema, COLLECTION_NAME);
//                                                        ^^^^^^^^^^^^^

export default Recipe;