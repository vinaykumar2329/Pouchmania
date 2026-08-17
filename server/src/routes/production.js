const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const { getProductions, createProduction, updateProduction, deleteProduction } = require('../controllers/productionController');

router.use(authMiddleware);
router.get('/', getProductions);
router.post('/', createProduction);
router.put('/:id', updateProduction);
router.delete('/:id', deleteProduction);

module.exports = router;
