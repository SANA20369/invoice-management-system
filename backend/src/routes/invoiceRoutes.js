const express = require("express");
const auth = require("../middleware/auth");
const { downloadInvoicePDF } = require('../controllers/invoiceController');

const {
  createInvoice,
  getInvoices,
  updateInvoice,
  deleteInvoice,
  updateStatus,
} = require("../controllers/invoiceController");

const router = express.Router();

router.use(auth);

router.post("/", createInvoice);
router.get("/", getInvoices);
router.put("/:id", updateInvoice);
router.put("/:id/status", updateStatus);
router.delete("/:id", deleteInvoice);
router.get('/:id/pdf', downloadInvoicePDF);

module.exports = router;