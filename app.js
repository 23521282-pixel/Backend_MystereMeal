const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const Recipe = require("./models/Recipe");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Route "/" hiển thị thông báo chào mừng
app.get("/", (req, res) => {
    res.send("Welcome to Mystère Meal API! Use /recipes, /search?q=, /ingredients?q=");
});

// Kết nối MongoDB
mongoose.connect("mongodb://localhost:27017/food_recipegit status\n")
    .then(() => console.log("MongoDB connected"))
    .catch(err => console.log(err));

// --- API ROUTES ---

// 1. Lấy tất cả công thức (limit 100)
app.get("/recipes", async (req, res) => {
    const recipes = await Recipe.find({}).limit(100);
    res.json(recipes);
});

// 2. Lấy công thức theo ID
app.get("/recipes/:id", async (req, res) => {
    try {
        const recipe = await Recipe.findById(req.params.id);
        if (!recipe) return res.status(404).json({ message: "Recipe not found" });
        res.json(recipe);
    } catch (err) {
        res.status(400).json({ message: "Invalid ID" });
    }
});

// 3. Tìm theo tên món
app.get("/search", async (req, res) => {
    const keyword = req.query.q || "";
    const recipes = await Recipe.find({
        RecipeName: { $regex: keyword, $options: "i" }
    });
    res.json(recipes);
});

// 4. Tìm theo nguyên liệu
app.get("/ingredients", async (req, res) => {
    const ing = req.query.q || "";
    const recipes = await Recipe.find({
        Cleaned_Ingredients: { $regex: ing, $options: "i" }
    });
    res.json(recipes);
});

// Start server
const PORT = 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
