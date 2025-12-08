// server.js (ĐÃ SỬA LỖI TRÙNG LẶP VÀ LỖI SCOPE)

import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

import connectDB from './Config/db.js';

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

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config();

const app = express();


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


const PORT = process.env.PORT || 5000;

(async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error(`Application failed to start: ${error.message}`);
        process.exit(1);
    }
})();