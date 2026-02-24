exports.calculateInvoice = (items) => {
  let subtotal = 0;
  let totalTax = 0;

  items.forEach(item => {
    const lineTotal = item.quantity * item.unitPrice;
    const taxAmount = (lineTotal * item.tax) / 100;

    subtotal += lineTotal;
    totalTax += taxAmount;
  });

  subtotal = Number(subtotal.toFixed(2));
  totalTax = Number(totalTax.toFixed(2));

  return {
    subtotal,
    totalTax,
    grandTotal: Number((subtotal + totalTax).toFixed(2))
  };
};