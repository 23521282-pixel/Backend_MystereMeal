
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import Recipe from "./models/Recipe.js";


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);



const server = express();

import ingredientsRoutes from "./routes/ingredientsRoutes.js";
app.use("/api/ingredients", ingredientsRoutes);

server.use(cors());
server.use(express.json());

server.set("view engine", "ejs");
server.set("views", path.join(__dirname, "views"));

server.get("/", (req, res) => {
    res.send("Welcome to Mystère Meal API! Use /recipes, /recipes-html, /search?q=, /ingredients?q=");
});

mongoose.connect("mongodb://localhost:27017/food_recipe")
    .then(() => console.log("MongoDB connected"))
    .catch(err => console.error(err));

const conn = mongoose.connection;

let bucket;
conn.once("open", () => {
    bucket = new mongoose.mongo.GridFSBucket(conn.db, {
        bucketName: "images"
    });
    console.log("GridFSBucket initialized");
});

server.get("/recipes", async (req, res) => {
    const recipes = await Recipe.find({}).limit(100);
    res.json(recipes);
});

server.get("/recipes/:id", async (req, res) => {
    try {
        const recipe = await Recipe.findById(req.params.id);
        if (!recipe) return res.status(404).json({ message: "Recipe not found" });
        res.json(recipe);
    } catch (err) {
        res.status(400).json({ message: "Invalid ID" });
    }
});

server.get("/search", async (req, res) => {
    const keyword = req.query.q || "";
    const recipes = await Recipe.find({
        Title: { $regex: keyword, $options: "i" }
    });
    res.json(recipes);
});

server.get("/ingredients", async (req, res) => {
    const ing = req.query.q || "";
    const recipes = await Recipe.find({
        Cleaned_Ingredients: { $regex: ing, $options: "i" }
    });
    res.json(recipes);
});

server.get("/recipes-html", async (req, res) => {
    const recipes = await Recipe.find({}).limit(100);

    const recipesWithImages = recipes.map(recipe => {
        let ingredientsArray = [];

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
        return {
            ...recipe._doc,
            Cleaned_Ingredients: ingredientsArray,
            imageURL: `/image/${filenameJpg}`
        };
    });

    res.render("recipes", { recipes: recipesWithImages });
});

server.get("/image/:filename", (req, res) => {
    if (!bucket) return res.status(500).send("Bucket not initialized yet");

    const filename = req.params.filename;
    const ext = path.extname(filename).toLowerCase();

    const contentType = ext === ".png" ? "image/png" : "image/jpeg";
    res.set("Content-Type", contentType);

    bucket.find({ filename }).toArray((err, files) => {
        if (!files || files.length === 0) return res.status(404).send("No file found");

        bucket.openDownloadStreamByName(filename).pipe(res);
    });
});


const PORT = 3000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
