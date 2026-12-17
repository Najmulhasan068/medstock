const Medicine = require('../models/Medicine');

const getMedicines = async (req, res, next) => {
  try {
    const { search = '', filter = 'all' } = req.query;
    const query = {};

    if (search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [{ name: regex }, { batchNo: regex }];
    }

    let medicines = await Medicine.find(query).sort({ expiryDate: 1, createdAt: -1 });

    const now = new Date();
    const thirtyDaysLater = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    if (filter === 'low-stock') {
      medicines = medicines.filter((item) => item.quantity <= item.reorderLevel);
    } else if (filter === 'expiring-soon') {
      medicines = medicines.filter((item) => {
        const exp = new Date(item.expiryDate);
        return exp <= thirtyDaysLater;
      });
    }

    res.status(200).json({
      success: true,
      count: medicines.length,
      data: medicines,
    });
  } catch (error) {
    next(error);
  }
};

const createMedicine = async (req, res, next) => {
  try {
    const { name, batchNo, expiryDate, quantity, reorderLevel, price } = req.body;

    const medicine = await Medicine.create({
      name,
      batchNo,
      expiryDate,
      quantity: Number(quantity),
      reorderLevel: reorderLevel !== undefined ? Number(reorderLevel) : 10,
      price: Number(price),
    });

    res.status(201).json({
      success: true,
      data: medicine,
    });
  } catch (error) {
    next(error);
  }
};

const updateMedicine = async (req, res, next) => {
  try {
    const updated = await Medicine.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      res.status(404);
      throw new Error('Medicine not found');
    }

    res.status(200).json({
      success: true,
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

const deleteMedicine = async (req, res, next) => {
  try {
    const deleted = await Medicine.findByIdAndDelete(req.params.id);

    if (!deleted) {
      res.status(404);
      throw new Error('Medicine not found');
    }

    res.status(200).json({
      success: true,
      message: 'Medicine deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMedicines,
  createMedicine,
  updateMedicine,
  deleteMedicine,
};
