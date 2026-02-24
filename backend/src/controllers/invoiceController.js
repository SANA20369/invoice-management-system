const Invoice = require("../models/Invoice");
const { calculateInvoice } = require("../services/invoiceService");
const { generateInvoicePDF } = require("../services/pdfService");

exports.createInvoice = async (req, res) => {
  try {
    const {
      client,
      invoiceDate,
      dueDate,
      items,
      placeOfSupply,
      sellerState,
    } = req.body;

    const result = calculateInvoice(
      items,
      invoiceDate,
      dueDate,
      sellerState,
      placeOfSupply
    );

    const invoice = await Invoice.create({
      user: req.user,
      client,
      invoiceDate,
      dueDate,
      placeOfSupply,
      sellerState,
      items: result.items,
      subtotal: result.subtotal,
      totalTax: result.totalTax,
      totalCGST: result.totalCGST,
      totalSGST: result.totalSGST,
      totalIGST: result.totalIGST,
      grandTotal: result.grandTotal,
      status: "Unpaid",
      invoiceNumber: "INV-" + Date.now(),
    });

    res.status(201).json(invoice);

  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.getInvoices = async (req, res) => {
  try {
    const { status, startDate, endDate } = req.query;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    let filter = { user: req.user };

    if (status) filter.status = status;

    if (startDate && endDate) {
      filter.invoiceDate = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    }

    const total = await Invoice.countDocuments(filter);

    const invoices = await Invoice.find(filter)
      .populate("client")
      .skip((page - 1) * limit)
      .limit(limit)
      .sort({ createdAt: -1 });

    res.status(200).json({
      invoices,
      pages: Math.ceil(total / limit),
      total,
      currentPage: page,
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findOneAndUpdate(
      { _id: req.params.id, user: req.user },
      req.body,
      { new: true }
    );

    if (!invoice)
      return res.status(404).json({ message: "Invoice not found" });

    res.status(200).json(invoice);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteInvoice = async (req, res) => {
  await Invoice.findOneAndDelete({
    _id: req.params.id,
    user: req.user,
  });
  res.json({ message: "Deleted successfully" });
};

exports.updateStatus = async (req, res) => {
  const invoice = await Invoice.findOneAndUpdate(
    { _id: req.params.id, user: req.user },
    { status: req.body.status },
    { new: true }
  );
  res.json(invoice);
};

exports.downloadInvoicePDF = async (req, res) => {
  try {
    const invoice = await Invoice.findOne({
      _id: req.params.id,
      user: req.user,
    }).populate("client");

    if (!invoice)
      return res.status(404).json({ message: "Invoice not found" });

    generateInvoicePDF(invoice, res);

  } catch (error) {
    res.status(500).json({ message: "PDF generation failed" });
  }
};