const Material = require('../models/Material');
const MaterialPurchase = require('../models/MaterialPurchase');

async function createMaterial(data) {
  return await Material.create(data);
}

async function updateMaterial(id, data) {
  return await Material.findByIdAndUpdate(id, data, { new: true });
}

async function createPurchase(data, user) {
  if (!user || !user._id) {
    throw new Error('User authentication required');
  }

  if (!data.material || !data.material.trim()) {
    throw new Error('Material name is required');
  }

  if (!data.quantity || data.quantity <= 0) {
    throw new Error('Quantity must be greater than 0');
  }

  if (!data.rate || data.rate <= 0) {
    throw new Error('Rate must be greater than 0');
  }

  const trimmedMaterial = data.material.trim();
  let material = await Material.findOne({ name: new RegExp(`^${trimmedMaterial}$`, 'i') });
  if (!material) {
    material = await Material.create({
      name: trimmedMaterial,
      unit: data.unit || 'Kg',
      minimumStock: 0,
      defaultRate: data.rate || 0,
      currentQuantity: 0
    });
  }

  const totalCost = data.quantity * data.rate;
  
  const purchase = await MaterialPurchase.create({
    materialId: material._id,
    quantity: data.quantity,
    rate: data.rate,
    totalCost,
    createdBy: user._id
  });

  await purchase.populate('materialId', 'name unit');
  await purchase.populate('createdBy', 'name email');

  return purchase;
}

async function updatePurchase(id, data, user) {
  const existing = await MaterialPurchase.findById(id);
  if (!existing) throw new Error('Purchase not found');

  // Validate input
  if (!data.material || !data.material.trim()) {
    throw new Error('Material name is required');
  }

  if (!data.quantity || data.quantity <= 0) {
    throw new Error('Quantity must be greater than 0');
  }

  if (!data.rate || data.rate <= 0) {
    throw new Error('Rate must be greater than 0');
  }

  // Look up material by name
  const trimmedMaterial = data.material.trim();
  let material = await Material.findOne({ name: new RegExp(`^${trimmedMaterial}$`, 'i') });
  
  // If no exact match, try partial match
  if (!material) {
    material = await Material.findOne({ name: new RegExp(trimmedMaterial, 'i') });
  }
  
  if (!material) {
    const availableMaterials = await Material.find().select('name').limit(10);
    const materialList = availableMaterials.map(m => m.name).join(', ');
    throw new Error(`Material '${trimmedMaterial}' not found. Available: ${materialList}`);
  }

  const totalCost = data.quantity * data.rate;

  const updated = await MaterialPurchase.findByIdAndUpdate(
    id,
    { 
      materialId: material._id,
      quantity: data.quantity,
      rate: data.rate,
      totalCost,
      createdBy: user._id 
    },
    { new: true }
  );

  await updated.populate('materialId', 'name unit');
  await updated.populate('createdBy', 'name email');

  return updated;
}

async function deletePurchase(id, user) {
  const existing = await MaterialPurchase.findById(id);
  if (!existing) throw new Error('Purchase not found');

  await MaterialPurchase.findByIdAndDelete(id);
}

async function getMaterials(query) {
  return await Material.find(query).sort({ name: 1 });
}

async function getPurchases(query) {
  return await MaterialPurchase.find(query)
    .populate('materialId', 'name unit')
    .populate('createdBy', 'name email')
    .sort({ createdAt: -1 });
}

module.exports = {
  createMaterial,
  updateMaterial,
  createPurchase,
  updatePurchase,
  deletePurchase,
  getMaterials,
  getPurchases
};
