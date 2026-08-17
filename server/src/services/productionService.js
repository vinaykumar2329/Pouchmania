const Production = require('../models/Production');
const Worker = require('../models/Worker');
const Product = require('../models/Product');
const Material = require('../models/Material');
const WorkerProductRate = require('../models/WorkerProductRate');
const { createStockTransaction, getCurrentStock } = require('./stockService');

async function deductMaterial(materialId, quantity) {
  const material = await Material.findById(materialId);
  if (!material) {
    throw new Error('Material not found');
  }
  if (material.currentQuantity < quantity) {
    throw new Error(`Insufficient material stock. Available: ${material.currentQuantity}, Required: ${quantity}`);
  }
  await Material.findByIdAndUpdate(materialId, { $inc: { currentQuantity: -quantity } });
}

async function restoreMaterial(materialId, quantity) {
  await Material.findByIdAndUpdate(materialId, { $inc: { currentQuantity: quantity } });
}

async function getRateForWorkerProduct(workerId, productId) {
  const mapping = await WorkerProductRate.findOne({ workerId, productId });
  return mapping ? mapping.rate : null;
}

async function createProduction(data, user) {
  const worker = await Worker.findById(data.workerId);
  if (!worker || worker.status !== 'ACTIVE') {
    throw new Error('Invalid worker selected');
  }
  const product = await Product.findById(data.productId);
  if (!product) {
    throw new Error('Invalid product selected');
  }

  if (data.materialId) {
    const material = await Material.findById(data.materialId);
    if (!material || material.status !== 'ACTIVE') {
      throw new Error('Invalid material selected');
    }
    if (data.materialQuantity > material.currentQuantity) {
      throw new Error(`Insufficient material stock. Available: ${material.currentQuantity}, Required: ${data.materialQuantity}`);
    }
    await deductMaterial(data.materialId, data.materialQuantity);
  }

  let labourRate = data.labourRate;
  if (!labourRate && data.productId) {
    const mappedRate = await getRateForWorkerProduct(data.workerId, data.productId);
    if (mappedRate) labourRate = mappedRate;
  }
  labourRate = labourRate || 0;
  const labourCost = data.quantity * labourRate;

  const production = await Production.create({
    ...data,
    labourRate,
    labourCost,
    createdBy: user._id
  });

  await createStockTransaction({
    type: 'PRODUCTION',
    productId: data.productId,
    quantity: data.quantity,
    referenceType: 'PRODUCTION',
    referenceId: production._id,
    date: data.date,
    notes: data.notes || '',
    createdBy: user._id
  });

  await production.populate('workerId', 'name');
  await production.populate('productId', 'name');
  if (data.materialId) {
    await production.populate('materialId', 'name unit');
  }
  await production.populate('createdBy', 'name email');

  return production;
}

async function getProductions(query) {
  return await Production.find(query)
    .populate('workerId', 'name')
    .populate('productId', 'name')
    .populate('materialId', 'name unit')
    .populate('createdBy', 'name email')
    .sort({ date: -1 });
}

async function updateProduction(id, data, user) {
  const existing = await Production.findById(id);
  if (!existing) throw new Error('Production not found');

  await createStockTransaction({
    type: 'ADJUSTMENT',
    productId: existing.productId,
    quantity: -existing.quantity,
    referenceType: 'PRODUCTION',
    referenceId: existing._id,
    date: new Date(),
    notes: `Reversed due to production update`,
    createdBy: user._id
  });

  if (existing.materialId && existing.materialQuantity) {
    await restoreMaterial(existing.materialId, existing.materialQuantity);
  }

  const worker = await Worker.findById(data.workerId || existing.workerId);
  const product = await Product.findById(data.productId || existing.productId);
  let labourRate = data.labourRate;
  if (!labourRate && data.productId) {
    const mappedRate = await getRateForWorkerProduct(data.workerId || existing.workerId, data.productId || existing.productId);
    if (mappedRate) labourRate = mappedRate;
  }
  labourRate = labourRate || 0;
  const quantity = data.quantity || existing.quantity;
  const labourCost = quantity * labourRate;

  const materialId = data.materialId || existing.materialId;
  const materialQuantity = data.materialQuantity || 0;

  if (materialId && materialQuantity > 0) {
    const material = await Material.findById(materialId);
    if (!material) {
      throw new Error('Material not found');
    }
    if (material.currentQuantity < materialQuantity) {
      throw new Error(`Insufficient material stock. Available: ${material.currentQuantity}, Required: ${materialQuantity}`);
    }
    await deductMaterial(materialId, materialQuantity);
  }

  const updated = await Production.findByIdAndUpdate(
    id,
    {
      ...data,
      materialId,
      materialQuantity,
      labourRate,
      labourCost,
      createdBy: user._id
    },
    { new: true }
  );

  await createStockTransaction({
    type: 'PRODUCTION',
    productId: updated.productId,
    quantity,
    referenceType: 'PRODUCTION',
    referenceId: updated._id,
    date: data.date || updated.date,
    notes: data.notes || updated.notes,
    createdBy: user._id
  });

  await updated.populate('workerId', 'name');
  await updated.populate('productId', 'name');
  if (updated.materialId) {
    await updated.populate('materialId', 'name unit');
  }
  await updated.populate('createdBy', 'name email');

  return updated;
}

async function deleteProduction(id, user) {
  const existing = await Production.findById(id);
  if (!existing) throw new Error('Production not found');

  await createStockTransaction({
    type: 'ADJUSTMENT',
    productId: existing.productId,
    quantity: -existing.quantity,
    referenceType: 'PRODUCTION',
    referenceId: existing._id,
    date: new Date(),
    notes: `Reversed due to production deletion`,
    createdBy: user._id
  });

  if (existing.materialId && existing.materialQuantity) {
    await restoreMaterial(existing.materialId, existing.materialQuantity);
  }

  await Production.findByIdAndDelete(id);
}

module.exports = {
  createProduction,
  getProductions,
  updateProduction,
  deleteProduction
};
