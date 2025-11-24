const mongoose = require("mongoose");

const RecipeSchema = new mongoose.Schema({
    Title: String,
    Ingredients: String,
    Cleaned_Ingredients: String,
    Instructions: String,
    Image_Name: String
}, { collection: "web_dev" }); // collection đúng

module.exports = mongoose.model("Recipe", RecipeSchema);
