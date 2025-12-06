import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

import ingredientsRoutes from "./routes/ingredientsRoutes.js";
import recipeRoutes from "./routes/recipeRoutes.js";   // <-- THÊM

import Recipe from "./models/Recipe.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const server = express();

server.use(cors());
server.use(express.json());

// Register API routes
server.use("/api/ingredients", ingredientsRoutes);
server.use("/api/recipes", recipeRoutes);            // <-- THÊM

server.set("view engine", "ejs");
server.set("views", path.join(__dirname, "views"));

// Home message
server.get("/", (req, res) => {
    res.send("Mystère Meal API running. Use /api/recipes, /api/ingredients");
});

// MONGO CONNECT
mongoose.connect("mongodb://localhost:27017/food_recipe")
    .then(() => console.log("MongoDB connected"))
    .catch(err => console.error(err));

// GridFS
const conn = mongoose.connection;
let bucket;
conn.once("open", () => {
    bucket = new mongoose.mongo.GridFSBucket(conn.db, { bucketName: "images" });
    console.log("GridFSBucket initialized");
});

// Image streaming
server.get("/image/:filename", (req, res) => {
    if (!bucket) return res.status(500).send("Bucket not initialized");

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
