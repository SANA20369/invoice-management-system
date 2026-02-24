const { calculateInvoice } = require("../src/services/invoiceService");

describe("Invoice Service - Business Logic Tests", () => {

  /* ===============================
     1️⃣ VALID CALCULATION TEST
  =============================== */
  test("should correctly calculate subtotal, tax and grand total", () => {
    const items = [
      { name: "Item 1", quantity: 2, unitPrice: 100, taxPercent: 10 }
    ];

    const result = calculateInvoice(
      items,
      "2024-01-01",
      "2024-01-10",
      false
    );

    expect(result.subtotal).toBe(200);
    expect(result.totalTax).toBe(20);
    expect(result.grandTotal).toBe(220);
  });


  /* ===============================
     2️⃣ ZERO QUANTITY (EDGE CASE)
  =============================== */
  test("should throw error if quantity is zero", () => {
    const items = [
      { name: "Item", quantity: 0, unitPrice: 100, taxPercent: 10 }
    ];

    expect(() =>
      calculateInvoice(items, "2024-01-01", "2024-01-10", false)
    ).toThrow("Quantity must be greater than zero");
  });


  /* ===============================
     3️⃣ NEGATIVE PRICE (EDGE CASE)
  =============================== */
  test("should throw error if unit price is negative", () => {
    const items = [
      { name: "Item", quantity: 2, unitPrice: -100, taxPercent: 10 }
    ];

    expect(() =>
      calculateInvoice(items, "2024-01-01", "2024-01-10", false)
    ).toThrow("Unit price cannot be negative");
  });


  /* ===============================
     4️⃣ INVALID TAX PERCENTAGE
  =============================== */
  test("should throw error for invalid tax percentage", () => {
    const items = [
      { name: "Item", quantity: 1, unitPrice: 100, taxPercent: 35 }
    ];

    expect(() =>
      calculateInvoice(items, "2024-01-01", "2024-01-10", false)
    ).toThrow();
  });


  /* ===============================
     5️⃣ DUE DATE BEFORE INVOICE DATE
  =============================== */
  test("should throw error if due date is before invoice date", () => {
    const items = [
      { name: "Item", quantity: 1, unitPrice: 100, taxPercent: 10 }
    ];

    expect(() =>
      calculateInvoice(items, "2024-01-10", "2024-01-01", false)
    ).toThrow("Due date cannot be before invoice date");
  });


  /* ===============================
     BONUS (Floating Point Safety)
  =============================== */
  test("should handle floating point rounding correctly", () => {
    const items = [
      { name: "Item", quantity: 3, unitPrice: 33.33, taxPercent: 5 }
    ];

    const result = calculateInvoice(
      items,
      "2024-01-01",
      "2024-01-10",
      false
    );

    expect(result.subtotal).toBeCloseTo(99.99, 2);
    expect(result.totalTax).toBeCloseTo(5.0, 2);
  });

});