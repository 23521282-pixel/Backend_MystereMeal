// routes/adminRoutes.js
const express = require("express");
const router = express.Router();
const adminController = require("../controllers/adminController");
const authMiddleware = require("../middleware/authMiddleware");

router.get("/users", authMiddleware, adminController.getAllUsers);
router.delete("/users/:id", authMiddleware, adminController.deleteUser);

router.get("/recipes", authMiddleware, adminController.getAllRecipes);

module.exports = router;
