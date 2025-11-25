const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path"); // thêm import path
const Recipe = require("./models/Recipe");

const server = express();

server.use(cors());
server.use(express.json());
server.set("view engine", "ejs");
server.set("views", __dirname + "/views");

// Home
server.get("/", (req, res) => {
    res.send("Welcome to Mystère Meal API! Use /recipes, /recipes-html, /search?q=, /ingredients?q=");
});

// Connect MongoDB
mongoose.connect("mongodb://localhost:27017/food_recipe")
    .then(() => console.log("MongoDB connected"))
    .catch(err => console.log(err));

const conn = mongoose.connection;

// Tạo GridFSBucket sau khi kết nối
let bucket;
conn.once("open", () => {
    bucket = new mongoose.mongo.GridFSBucket(conn.db, { bucketName: "images" });
    console.log("GridFSBucket initialized");
});

// --- Routes ---

// 1. Lấy tất cả công thức (limit 100)
server.get("/recipes", async (req, res) => {
    const recipes = await Recipe.find({}).limit(100);
    res.json(recipes);
});

// 2. Lấy công thức theo ID
server.get("/recipes/:id", async (req, res) => {
    try {
        const recipe = await Recipe.findById(req.params.id);
        if (!recipe) return res.status(404).json({ message: "Recipe not found" });
        res.json(recipe);
    } catch (err) {
        res.status(400).json({ message: "Invalid ID" });
    }
});

// 3. Tìm theo tên món
server.get("/search", async (req, res) => {
    const keyword = req.query.q || "";
    const recipes = await Recipe.find({
        Title: { $regex: keyword, $options: "i" }
    });
    res.json(recipes);
});

// 4. Tìm theo nguyên liệu
server.get("/ingredients", async (req, res) => {
    const ing = req.query.q || "";
    const recipes = await Recipe.find({
        Cleaned_Ingredients: { $regex: ing, $options: "i" }
    });
    res.json(recipes);
});

// 5. HTML view
// 5. HTML view
server.get("/recipes-html", async (req, res) => {
    const recipes = await Recipe.find({}).limit(100);

    const recipesWithImages = recipes.map(recipe => {
        let ingredientsArray = [];

        // Nếu Cleaned_Ingredients là string JSON, parse ra array
        if (typeof recipe.Cleaned_Ingredients === "string") {
            try {
                ingredientsArray = JSON.parse(recipe.Cleaned_Ingredients.replace(/'/g, '"'));
            } catch (err) {
                console.log(`Error parsing ingredients for ${recipe.Title}`);
                ingredientsArray = [];
            }
        } else if (Array.isArray(recipe.Cleaned_Ingredients)) {
            ingredientsArray = recipe.Cleaned_Ingredients;
        }

        const filenameJpg = `${recipe.Image_Name}.jpg`;
        const filenamePng = `${recipe.Image_Name}.png`;

        return {
            ...recipe._doc,
            Cleaned_Ingredients: ingredientsArray,
            imageURL: `/image/${filenameJpg}` // mặc định jpg
        };
    });

    res.render("recipes", { recipes: recipesWithImages });
});

// 6. Route lấy ảnh theo filename
server.get("/image/:filename", (req, res) => {
    if (!bucket) return res.status(500).send("Bucket not initialized yet");

    const filename = req.params.filename;

    bucket.find({ filename }).toArray((err, files) => {
        if (!files || files.length === 0) return res.status(404).send("No file found");

        const ext = path.extname(filename).toLowerCase();
        const contentType = ext === ".png" ? "image/png" : "image/jpeg";

        res.set("Content-Type", contentType);
        bucket.openDownloadStreamByName(filename).pipe(res);
    });
});

// Start server
const PORT = 3000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
