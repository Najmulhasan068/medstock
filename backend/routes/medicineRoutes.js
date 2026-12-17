const express = require('express');
const router = express.Router();
const {
  getMedicines,
  createMedicine,
  updateMedicine,
  deleteMedicine,
} = require('../controllers/medicineController');

router.route('/').get(getMedicines).post(createMedicine);
router.route('/:id').put(updateMedicine).delete(deleteMedicine);

module.exports = router;
