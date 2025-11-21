const mongoose = require("mongoose");

const RecipeSchema = new mongoose.Schema({
    RecipeName: String,
    Ingredients: String,
    Cleaned_Ingredients: String,
    Image_Name: String,
    RecipeInstructions: String
}, { collection: "food" });

module.exports = mongoose.model("Recipe", RecipeSchema);
