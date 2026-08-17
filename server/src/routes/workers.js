const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const { getWorkers, getMyProfile, createWorker, updateWorker, deleteWorker } = require('../controllers/workerController');

router.use(authMiddleware);
router.get('/', getWorkers);
router.get('/me', getMyProfile);
router.post('/', createWorker);
router.put('/:id', updateWorker);
router.delete('/:id', deleteWorker);

module.exports = router;
