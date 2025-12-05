// routes/ingredientsRoutes.js
import express from "express";
import { importIngredient } from "../controllers/ingredientsController.js";

const router = express.Router();

router.post("/import", importIngredient);

export default router;
