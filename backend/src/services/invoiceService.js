const round = (num) =>
  Math.round((Number(num) + Number.EPSILON) * 100) / 100;

const calculateInvoice = (
  items,
  invoiceDate,
  dueDate,
  sellerState,
  placeOfSupply
) => {

  if (!items || items.length === 0) {
    throw new Error("Invoice must contain at least one item");
  }

  if (new Date(dueDate) < new Date(invoiceDate)) {
    throw new Error("Due date cannot be before invoice date");
  }

  const isInterState =
    sellerState.trim().toLowerCase() !==
    placeOfSupply.trim().toLowerCase();

  let subtotal = 0;
  let totalTax = 0;
  let totalCGST = 0;
  let totalSGST = 0;
  let totalIGST = 0;

  const updatedItems = items.map((item) => {

    const quantity = Number(item.quantity);
    const unitPrice = Number(item.unitPrice);
    const taxPercent = Number(item.taxPercent);

    if (isNaN(quantity) || quantity <= 0)
      throw new Error("Quantity must be greater than zero");

    if (isNaN(unitPrice) || unitPrice < 0)
      throw new Error("Unit price cannot be negative");

    if (isNaN(taxPercent) || taxPercent < 0 || taxPercent > 28)
      throw new Error("Invalid GST percentage");

    const lineTotal = quantity * unitPrice;
    const taxAmount = (lineTotal * taxPercent) / 100;

    let cgst = 0;
    let sgst = 0;
    let igst = 0;

    if (isInterState) {
      igst = taxAmount;
      totalIGST += igst;
    } else {
      cgst = taxAmount / 2;
      sgst = taxAmount / 2;
      totalCGST += cgst;
      totalSGST += sgst;
    }

    subtotal += lineTotal;
    totalTax += taxAmount;

    return {
      name: item.name,
      quantity,
      unitPrice,
      taxPercent,
      cgst: round(cgst),
      sgst: round(sgst),
      igst: round(igst),
    };
  });

  subtotal = round(subtotal);
  totalTax = round(totalTax);
  totalCGST = round(totalCGST);
  totalSGST = round(totalSGST);
  totalIGST = round(totalIGST);

  const grandTotal = round(subtotal + totalTax);

  if (
    isNaN(subtotal) ||
    isNaN(totalTax) ||
    isNaN(grandTotal)
  ) {
    throw new Error("Calculation error detected");
  }

  return {
    items: updatedItems,
    subtotal,
    totalTax,
    totalCGST,
    totalSGST,
    totalIGST,
    grandTotal,
  };
};

module.exports = { calculateInvoice };