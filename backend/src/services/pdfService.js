const PDFDocument = require("pdfkit");

exports.generateInvoicePDF = async (invoice, res) => {
  try {
    const doc = new PDFDocument({ size: "A4", margin: 50 });

    res.setHeader(
      "Content-Disposition",
      `attachment; filename=${invoice.invoiceNumber}.pdf`
    );
    res.setHeader("Content-Type", "application/pdf");

    doc.pipe(res);

    /* ================= HEADER ================= */

    doc.rect(0, 0, doc.page.width, 70).fill("#1f2937");

    doc.fillColor("white")
       .font("Helvetica-Bold")
       .fontSize(22)
       .text("INVOICE", 50, 25);

    doc.font("Helvetica")
       .fontSize(9)
       .text("Invoice Management System", 350, 25, { width: 200, align: "right" })
       .text("Kolkata, West Bengal", 350, 38, { width: 200, align: "right" })
       .text("support@invoicepro.com", 350, 51, { width: 200, align: "right" });

    doc.fillColor("black");

    /* ================= CLIENT INFO ================= */

    const infoTop = 100;

    doc.font("Helvetica-Bold").fontSize(11).text("Bill To:", 50, infoTop);

    doc.font("Helvetica").fontSize(10);
    doc.text(invoice.client.name, 50, infoTop + 16);
    doc.text(invoice.client.email, 50, infoTop + 30);
    doc.text(invoice.client.address || "N/A", 50, infoTop + 44);
    doc.text(`State: ${invoice.placeOfSupply}`, 50, infoTop + 58);
    doc.text(`GSTIN: ${invoice.client.gstin || "N/A"}`, 50, infoTop + 72);

    doc.text(`Invoice No: ${invoice.invoiceNumber}`, 350, infoTop);
    doc.text(`Invoice Date: ${new Date(invoice.invoiceDate).toDateString()}`, 350, infoTop + 18);
    doc.text(`Due Date: ${new Date(invoice.dueDate).toDateString()}`, 350, infoTop + 36);

    /* ================= TABLE ================= */

    const tableTop = 200;
    const rowHeight = 32;   // increased for safety
    const padding = 10;

    const columns = [
      { label: "Item", width: 200 },
      { label: "Qty", width: 50 },
      { label: "Price", width: 70 },
      { label: "GST%", width: 50 },
      { label: "Tax", width: 70 },
      { label: "Total", width: 80 }
    ];

    let startX = 50;
    let y = tableTop;

    /* ===== HEADER ROW ===== */

    doc.rect(startX, y, columns.reduce((a, c) => a + c.width, 0), rowHeight)
       .fill("#0f172a");

    doc.fillColor("white").font("Helvetica-Bold").fontSize(10);

    let x = startX;

    columns.forEach(col => {
      doc.text(col.label, x + padding, y + 11, {
        width: col.width - padding * 2,
        align: col.label === "Item" ? "left" : "right"
      });
      x += col.width;
    });

    doc.fillColor("black");
    y += rowHeight;

    /* ===== DATA ROWS ===== */

    invoice.items.forEach(item => {

      const tax =
        Number(item.cgst) +
        Number(item.sgst) +
        Number(item.igst);

      const base =
        Number(item.quantity) *
        Number(item.unitPrice);

      const total = base + tax;

      // Draw row border
      doc.rect(startX, y, columns.reduce((a, c) => a + c.width, 0), rowHeight)
         .stroke("#d1d5db");

      x = startX;

      const rowData = [
        item.name,
        item.quantity,
        `Rs. ${item.unitPrice}`,
        `${item.taxPercent}%`,
        `Rs. ${tax.toFixed(2)}`,
        `Rs. ${total.toFixed(2)}`
      ];

      doc.font("Helvetica").fontSize(10);

      rowData.forEach((data, i) => {
        doc.text(String(data), x + padding, y + 11, {
          width: columns[i].width - padding * 2,
          align: i === 0 ? "left" : "right"
        });
        x += columns[i].width;
      });

      y += rowHeight;
    });

    /* ================= TOTAL BOX ================= */

    const totalBoxWidth = 270;
    const totalBoxX = 50 + columns.reduce((a, c) => a + c.width, 0) - totalBoxWidth;
    const totalBoxY = y + 20;

    doc.rect(totalBoxX, totalBoxY, totalBoxWidth, 120)
       .stroke("#9ca3af");

    doc.fontSize(10);

    const totalTax =
      invoice.totalCGST +
      invoice.totalSGST +
      invoice.totalIGST;

    const summaryLines = [
      `Subtotal: Rs. ${invoice.subtotal}`,
      `CGST: Rs. ${invoice.totalCGST}`,
      `SGST: Rs. ${invoice.totalSGST}`,
      `IGST: Rs. ${invoice.totalIGST}`,
      `Total Tax: Rs. ${totalTax}`
    ];

    let summaryY = totalBoxY + 12;

    summaryLines.forEach(line => {
      doc.text(line, totalBoxX + 15, summaryY);
      summaryY += 18;
    });

    doc.rect(totalBoxX, totalBoxY + 95, totalBoxWidth, 25)
       .fill("#1f2937");

    doc.fillColor("white")
       .font("Helvetica-Bold")
       .text(`Grand Total: Rs. ${invoice.grandTotal}`,
         totalBoxX + 15,
         totalBoxY + 102
       );

    doc.fillColor("black");

    /* ================= SIGNATURE ================= */

    doc.moveTo(350, 750)
       .lineTo(550, 750)
       .stroke();

    doc.fontSize(10)
       .text("Authorized Signature", 350, 755, { width: 200, align: "center" });

    doc.end();

  } catch (error) {
    console.error("PDF ERROR:", error);
    res.status(500).json({ message: "PDF generation failed" });
  }
};