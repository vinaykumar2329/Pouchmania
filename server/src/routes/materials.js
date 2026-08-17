const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const { getMaterials, createMaterial, updateMaterial, getPurchases, createPurchase, updatePurchase, deletePurchase } = require('../controllers/materialController');

router.use(authMiddleware);

// Purchase routes MUST come before parameterized routes
router.get('/purchases', getPurchases);
router.post('/purchases', createPurchase);
router.put('/purchases/:id', updatePurchase);
router.delete('/purchases/:id', deletePurchase);

// Material routes
router.get('/', getMaterials);
router.post('/', createMaterial);
router.put('/:id', updateMaterial);

module.exports = router;
