// models/Ingredient.js
import mongoose from "mongoose";

const IngredientSchema = new mongoose.Schema({
    Descrip: String,
    Energy_kcal: Number,
    Protein_g: Number,
    Fat_g: Number,
    Carb_g: Number,
    Fiber_g: Number,
    Sugar_g: Number
}, { timestamps: true });

export default mongoose.model("Ingredient", IngredientSchema);
