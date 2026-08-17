const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const { getSales, createSale, updateSale, deleteSale } = require('../controllers/salesController');

router.use(authMiddleware);
router.get('/', getSales);
router.post('/', createSale);
router.put('/:id', updateSale);
router.delete('/:id', deleteSale);

module.exports = router;
