import IngredientNutrition from '../models/IngredientNutrition.js';


const normalizeUnit = (inputUnit) => {
    if (!inputUnit) return '';
    const unit = inputUnit.toLowerCase().trim();

    const unitMap = {
        // Khối lượng
        'gram': 'g', 'grams': 'g', 'gr': 'g', 'gms': 'g',
        'kilogram': 'kg', 'kilograms': 'kg', 'kilo': 'kg', 'kgs': 'kg',
        'ounce': 'oz', 'ounces': 'oz',
        'pound': 'lb', 'pounds': 'lb', 'lbs': 'lb',
        // Thể tích
        'milliliter': 'ml', 'milliliters': 'ml',
        'liter': 'l', 'liters': 'l',
        'tablespoon': 'tbsp', 'tablespoons': 'tbsp', 'tbs': 'tbsp',
        'teaspoon': 'tsp', 'teaspoons': 'tsp',
        'cup': 'cup', 'cups': 'cup',
        // Số lượng
        'piece': 'piece', 'pieces': 'piece', 'pc': 'piece', 'pcs': 'piece',
        'whole': 'piece', 'head': 'head', 'clove': 'clove', 'slice': 'slice',
        'stalk': 'stalk', 'stick': 'stick', 'fillet': 'fillet', 'can': 'can'
    };

    return unitMap[unit] || unit;
};


const performCalculation = (ingredient, quantity, unit) => {
    const qty = parseFloat(quantity);

    if (isNaN(qty) || qty <= 0) {
        return { calories: 0, protein: 0, fat: 0, carbs: 0 };
    }

    const cleanUnit = normalizeUnit(unit);

    let conversions = {};
    if (ingredient.conversions) {
        if (typeof ingredient.conversions.get === 'function') {
            conversions = Object.fromEntries(ingredient.conversions);
        } else {
            conversions = ingredient.conversions;
        }
    }


    let factor = conversions[cleanUnit];

    if (!factor) factor = conversions[unit.toLowerCase().trim()];

    if (!factor) factor = conversions[cleanUnit.replace(/s$/, '')];


    if (!factor) {
        const std = ingredient.standardUnit || '100g';

        // Trường hợp A: DB lưu chuẩn là 100g
        if (std === '100g') {
            if (cleanUnit === 'g') factor = 0.01;
            else if (cleanUnit === 'kg') factor = 10;
            else if (cleanUnit === 'oz') factor = 0.2835;
            else if (cleanUnit === 'lb') factor = 4.53;
        }

        else if (std === '100ml') {
            if (cleanUnit === 'ml') factor = 0.01;
            else if (cleanUnit === 'l') factor = 10;
        }

        if (cleanUnit === std) {
            factor = 1;
        }
    }

    if (!factor) {
        console.log(`[WARN] Không tìm thấy cách đổi: ${qty} ${unit} -> ${ingredient.standardUnit} (${ingredient.name})`);
        return { calories: 0, protein: 0, fat: 0, carbs: 0 };
    }

    const totalStandardUnits = qty * factor;

    console.log(`[CALC] ${ingredient.name}: ${qty}${cleanUnit} (x${factor}) = ${totalStandardUnits * ingredient.caloriesPerUnit} cal`);

    return {
        calories: Math.round(ingredient.caloriesPerUnit * totalStandardUnits),
        protein: parseFloat((ingredient.proteinPerUnit * totalStandardUnits).toFixed(1)),
        fat: parseFloat((ingredient.fatPerUnit * totalStandardUnits).toFixed(1)),
        carbs: parseFloat((ingredient.carbsPerUnit * totalStandardUnits).toFixed(1))
    };
};



export const getAllIngredientNutrition = async (req, res) => {
    try {
        const collectionName = IngredientNutrition.collection.name;
        console.log(`[DEBUG] Model is pointing to Collection: ${collectionName}`);

        const ingredients = await IngredientNutrition.find({}); // Bỏ filter để test

        console.log(`[DEBUG] Fetched ${ingredients.length} documents.`);

        res.status(200).json(ingredients);
    } catch (error) {
        console.error("[ERROR] Final check failed:", error);
        res.status(500).json({ message: 'Final check failed.' });
    }
};
export const getIngredientNutritionByName = async (req, res) => {
    try {
        const { name } = req.params;
        const searchName = name.toLowerCase().trim();

        const ingredient = await IngredientNutrition.findOne({
            $or: [
                { name: searchName },
                { aliases: searchName }
            ]
        });

        if (!ingredient) {
            return res.status(404).json({ message: 'Ingredient nutrition data not found' });
        }

        res.json(ingredient);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

export const calculateIngredientNutrition = async (req, res) => {
    try {
        const { name, quantity, unit } = req.body;

        if (!name || quantity === undefined || !unit) {
            return res.status(400).json({ message: 'Name, quantity, and unit are required' });
        }

        const searchName = name.toLowerCase().trim();
        const ingredient = await IngredientNutrition.findOne({
            $or: [
                { name: searchName },
                { aliases: searchName }
            ]
        });

        if (!ingredient) {
            return res.json({
                ingredient: name,
                quantity,
                unit,
                nutrition: { calories: 0, protein: 0, fat: 0, carbs: 0 },
                notFound: true
            });
        }

        const nutrition = performCalculation(ingredient, quantity, unit);

        res.json({
            ingredient: ingredient.name,
            quantity,
            unit,
            nutrition
        });
    } catch (error) {
        console.error("[ERROR] Single calculation failed:", error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

export const calculateRecipeNutrition = async (req, res) => {
    try {
        const { ingredients } = req.body;

        if (!ingredients || !Array.isArray(ingredients)) {
            return res.status(400).json({ message: 'Ingredients list is required and must be an array.' });
        }

        let totalNutrition = { calories: 0, protein: 0, fat: 0, carbs: 0 };
        const ingredientDetails = [];

        for (const ing of ingredients) {
            const { name, quantity, unit } = ing;

            if (!name || !quantity || !unit) {
                ingredientDetails.push({ ...ing, error: "Missing data" });
                continue;
            }

            const searchName = name.toLowerCase().trim();


            let ingredient = await IngredientNutrition.findOne({
                $or: [
                    { name: searchName },
                    { aliases: searchName }
                ]
            });

            if (!ingredient) {
                ingredient = await IngredientNutrition.findOne({
                    $or: [
                        { name: searchName + 's' },
                        { aliases: searchName + 's' }
                    ]
                });
            }

            if (!ingredient && searchName.endsWith('s')) {
                const singularName = searchName.slice(0, -1);
                ingredient = await IngredientNutrition.findOne({
                    $or: [
                        { name: singularName },
                        { aliases: singularName }
                    ]
                });
            }

            if (ingredient) {
                const nutrition = performCalculation(ingredient, quantity, unit);

                totalNutrition.calories += nutrition.calories;
                totalNutrition.protein += nutrition.protein;
                totalNutrition.fat += nutrition.fat;
                totalNutrition.carbs += nutrition.carbs;

                ingredientDetails.push({
                    name: ingredient.name,
                    inputName: name,
                    quantity,
                    unit,
                    nutrition
                });
            } else {
                console.log(`[WARN] Not found in DB: ${searchName}`);
                ingredientDetails.push({
                    name: name,
                    quantity,
                    unit,
                    nutrition: { calories: 0, protein: 0, fat: 0, carbs: 0 },
                    notFound: true
                });
            }
        }

        totalNutrition.calories = Math.round(totalNutrition.calories);
        totalNutrition.protein = Math.round(totalNutrition.protein * 10) / 10;
        totalNutrition.fat = Math.round(totalNutrition.fat * 10) / 10;
        totalNutrition.carbs = Math.round(totalNutrition.carbs * 10) / 10;

        res.json({
            totalNutrition,
            ingredientDetails
        });

    } catch (error) {
        console.error("[ERROR] Recipe calculation error:", error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

export const createIngredientNutrition = async (req, res) => {
    try {
        const { name, caloriesPerUnit, proteinPerUnit, fatPerUnit, carbsPerUnit, standardUnit, aliases, conversions } = req.body;

        if (!name) {
            return res.status(400).json({ message: 'Ingredient name is required' });
        }

        const existing = await IngredientNutrition.findOne({ name: name.toLowerCase() });

        const updateData = {
            name: name.toLowerCase(),
            caloriesPerUnit,
            proteinPerUnit,
            fatPerUnit,
            carbsPerUnit,
            standardUnit: standardUnit || '100g',
            aliases: aliases || [],
            conversions: conversions || {}
        };

        if (existing) {
            Object.assign(existing, updateData);
            await existing.save();
            res.json(existing);
        } else {
            const ingredient = await IngredientNutrition.create(updateData);
            res.status(201).json(ingredient);
        }
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};