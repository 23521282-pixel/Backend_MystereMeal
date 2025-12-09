import mongoose from 'mongoose';

const ingredientNutritionSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    caloriesPerUnit: {
        type: Number,
        required: true,
        min: 0
    },
    proteinPerUnit: {
        type: Number,
        required: true,
        min: 0
    },
    fatPerUnit: {
        type: Number,
        required: true,
        min: 0
    },
    carbsPerUnit: {
        type: Number,
        required: true,
        min: 0
    },
    standardUnit: {
        type: String,
        required: true,
        default: '100g'
    },
    aliases: [{
        type: String,
        lowercase: true,
        trim: true
    }],
    conversions: {
        type: Map,
        of: Number,
        default: new Map()
    }
}, {
    timestamps: true
});

ingredientNutritionSchema.index({ aliases: 1 });

ingredientNutritionSchema.methods.calculateNutrition = function(quantity, unit) {
    const conversionFactor = this.getConversionFactor(unit);
    const actualQuantity = quantity * conversionFactor;

    return {
        calories: (this.caloriesPerUnit * actualQuantity).toFixed(1),
        protein: (this.proteinPerUnit * actualQuantity).toFixed(1),
        fat: (this.fatPerUnit * actualQuantity).toFixed(1),
        carbs: (this.carbsPerUnit * actualQuantity).toFixed(1)
    };
};

ingredientNutritionSchema.methods.getConversionFactor = function(unit) {
    if (!unit || unit === this.standardUnit) return 1;
    return this.conversions.get(unit) || 1;
};

const MODEL_NAME = 'IngredientNutrition';
const COLLECTION_NAME_IN_ATLAS = 'ingredient';

if (mongoose.models[MODEL_NAME]) {
    delete mongoose.models[MODEL_NAME];
}

const IngredientNutrition = mongoose.model(
    MODEL_NAME,
    ingredientNutritionSchema,
    COLLECTION_NAME_IN_ATLAS
);

export default IngredientNutrition;