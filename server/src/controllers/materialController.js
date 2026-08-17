const { getMaterials, createMaterial, updateMaterial, createPurchase, updatePurchase, deletePurchase, getPurchases } = require('../services/materialService');
const Activity = require('../models/Activity');
const { logActivity } = require('../controllers/authController');

exports.getMaterials = async (req, res) => {
  try {
    const materials = await getMaterials({});
    res.json(materials);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createMaterial = async (req, res) => {
  try {
    const material = await createMaterial(req.body);
    res.status(201).json(material);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.updateMaterial = async (req, res) => {
  try {
    const material = await updateMaterial(req.params.id, req.body);
    res.json(material);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.getPurchases = async (req, res) => {
  try {
    const purchases = await getPurchases({});
    res.json(purchases);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createPurchase = async (req, res) => {
  try {
    const purchase = await createPurchase(req.body, req.user);
    res.status(201).json(purchase);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.updatePurchase = async (req, res) => {
  try {
    const purchase = await updatePurchase(req.params.id, req.body, req.user);
    res.json(purchase);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.deletePurchase = async (req, res) => {
  try {
    await deletePurchase(req.params.id, req.user);
    res.json({ message: 'Purchase deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
