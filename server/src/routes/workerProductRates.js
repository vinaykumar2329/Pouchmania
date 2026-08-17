const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const { getRates, createRate, updateRate, deleteRate } = require('../controllers/workerProductRateController');

router.use(authMiddleware);
router.get('/', getRates);
router.post('/', createRate);
router.put('/:id', updateRate);
router.delete('/:id', deleteRate);

module.exports = router;
