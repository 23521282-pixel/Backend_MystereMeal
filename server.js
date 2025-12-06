// server.js (ĐÃ SỬA LỖI TRÙNG LẶP VÀ LỖI SCOPE)

import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Configs (Sử dụng cấu trúc mới để kết nối DB)
import connectDB from './config/db.js'; // Giả định: export default connectDB

// Modules Middleware
import swaggerUi from 'swagger-ui-express';
import path from 'path';

// Routes
import recipeRoutes from './routes/recipeRoutes.js';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import ingredientNutritionRoutes from './routes/ingredientsRoutes.js';
import shoppingListRoutes from './routes/shoppingListRoutes.js';
import ingredientsRoutes from "./routes/ingredientsRoutes.js";

// Định nghĩa __filename và __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables
dotenv.config();

// Khởi tạo Server
const app = express();

// --- Middleware ---

app.use(cors({
    origin: [
        'http://localhost:5173',
        'https://mystere-meal-frontend.vercel.app',
        /https:\/\/mystere-meal-frontend.*\.vercel\.app/,
        'https://frontend-final-gamma.vercel.app',
        'https://frontend-final-deploy-delta.vercel.app'
    ],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// --- Swagger Documentation ---
try {
    const swaggerDocument = JSON.parse(
        readFileSync(join(__dirname, 'docs', 'swagger.json'), 'utf8')
    );

    app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument, {
        customCss: '.swagger-ui .topbar { display: none }',
        customSiteTitle: 'Mystère Meal API Docs'
    }));
} catch (error) {
    console.log("Warning: swagger.json not found or invalid. Docs might not work.");
}


// --- GridFS và EJS ---

const conn = mongoose.connection;
let bucket;
conn.once("open", () => {
    bucket = new mongoose.mongo.GridFSBucket(conn.db, { bucketName: "images" });
    console.log("GridFSBucket initialized");
});

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Stream images
app.get("/image/:filename", (req, res) => {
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

// --- Routes ---
app.use('/api/recipes', recipeRoutes);
app.use('/api/ingredients', ingredientsRoutes);
app.use('/api/users', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/ingredients/nutrition', ingredientNutritionRoutes);
app.use('/api/shopping-list', shoppingListRoutes);


// Root endpoint
app.get('/', (req, res) => {
    res.json({
        message: 'Mystère Meal API Server',
        version: '1.0.0',
        status: 'OK',
        endpoints: {
            recipes: '/api/recipes',
            ingredients: '/api/ingredients',
            apiDocs: '/api-docs',
            health: '/api/health'
        }
    });
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'System is healthy' });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ message: 'Something went wrong!', error: err.message });
});

// ----------------------------------------------------
// KHỞI ĐỘNG SERVER VÀ KẾT NỐI DB (Đã sửa lỗi)
// ----------------------------------------------------
const PORT = process.env.PORT || 5000;

// Sử dụng IIFE để xử lý kết nối DB BẤT ĐỒNG BỘ và khởi động app.listen
(async () => {
    try {
        await connectDB(); // Gọi hàm kết nối DB (export default)

        // Khởi động server CHỈ SAU KHI kết nối DB thành công
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        // Lỗi sẽ được bắt trong connectDB, nhưng catch ở đây là dự phòng.
        console.error(`Application failed to start: ${error.message}`);
        process.exit(1);
    }
})();