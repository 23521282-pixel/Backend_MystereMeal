import express from 'express';
import {
    getShoppingList,
    addItemToShoppingList,
    addBulkItemsToShoppingList,
    updateShoppingListItem,
    toggleShoppingListItem,
    deleteShoppingListItem,
    clearCheckedItems,
    getShoppingListItemsByRecipe
} from '../controllers/shoppingListController.js';
import { protect } from '../Middleware/auth.js';

const router = express.Router();

router.use(protect);
router.get('/', getShoppingList);
router.post('/items', addItemToShoppingList);
router.post('/items/bulk', addBulkItemsToShoppingList);
router.put('/items/:itemId', updateShoppingListItem);
router.patch('/items/:itemId/toggle', toggleShoppingListItem);
router.delete('/items/:itemId', deleteShoppingListItem);
router.delete('/clear-completed', clearCheckedItems);
router.get('/recipe/:recipeId', getShoppingListItemsByRecipe);


export default router;