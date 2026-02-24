import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api";

export default function CreateInvoice() {
  const navigate = useNavigate();
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    client: "",
    invoiceDate: "",
    dueDate: "",
    sellerState: "West Bengal",
    placeOfSupply: "",
    items: [{ name: "", quantity: 1, price: 0, gstRate: 0 }],
  });

  useEffect(() => {
    API.get("/clients").then((res) => setClients(res.data));
  }, []);

  const addItem = () => {
    setForm({
      ...form,
      items: [
        ...form.items,
        { name: "", quantity: 1, price: 0, gstRate: 0 },
      ],
    });
  };

  const removeItem = (index) => {
    const updated = form.items.filter((_, i) => i !== index);
    setForm({ ...form, items: updated });
  };

  const updateItem = (index, field, value) => {
    const updated = [...form.items];
    updated[index][field] = value;
    setForm({ ...form, items: updated });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // 🔥 TRANSFORM DATA TO MATCH BACKEND
      const transformedData = {
        client: form.client,
        invoiceDate: form.invoiceDate,
        dueDate: form.dueDate,
        sellerState: form.sellerState,
        placeOfSupply: form.placeOfSupply,
        items: form.items.map((item) => ({
          name: item.name,
          quantity: Number(item.quantity),
          unitPrice: Number(item.price),       // renamed
          taxPercent: Number(item.gstRate),    // renamed
        })),
      };

      await API.post("/invoices", transformedData);

      navigate("/invoices");
    } catch (err) {
      alert(err.response?.data?.message || "Error creating invoice");
    }

    setLoading(false);
  };

  return (
    <div className="max-w-4xl mx-auto bg-white p-8 shadow">
      <h2 className="text-2xl font-bold mb-6">Create Invoice</h2>

      <form onSubmit={handleSubmit} className="space-y-6">

        {/* Client */}
        <select
          required
          className="border p-2 w-full"
          onChange={(e) =>
            setForm({ ...form, client: e.target.value })
          }
        >
          <option value="">Select Client</option>
          {clients.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>

        {/* Dates */}
        <div className="grid grid-cols-2 gap-4">
          <input
            type="date"
            required
            className="border p-2"
            onChange={(e) =>
              setForm({ ...form, invoiceDate: e.target.value })
            }
          />
          <input
            type="date"
            required
            className="border p-2"
            onChange={(e) =>
              setForm({ ...form, dueDate: e.target.value })
            }
          />
        </div>

        {/* Place of Supply */}
        <input
          type="text"
          placeholder="Place of Supply"
          required
          className="border p-2 w-full"
          onChange={(e) =>
            setForm({ ...form, placeOfSupply: e.target.value })
          }
        />

        {/* Items */}
        {form.items.map((item, index) => (
          <div key={index} className="grid grid-cols-5 gap-2">
            <input
              placeholder="Item Name"
              className="border p-2"
              onChange={(e) =>
                updateItem(index, "name", e.target.value)
              }
            />
            <input
              type="number"
              placeholder="Qty"
              className="border p-2"
              onChange={(e) =>
                updateItem(index, "quantity", Number(e.target.value))
              }
            />
            <input
              type="number"
              placeholder="Price"
              className="border p-2"
              onChange={(e) =>
                updateItem(index, "price", Number(e.target.value))
              }
            />
            <input
              type="number"
              placeholder="GST %"
              className="border p-2"
              onChange={(e) =>
                updateItem(index, "gstRate", Number(e.target.value))
              }
            />
            <button
              type="button"
              onClick={() => removeItem(index)}
              className="bg-red-500 text-white"
            >
              X
            </button>
          </div>
        ))}

        <button
          type="button"
          onClick={addItem}
          className="border px-4 py-2"
        >
          + Add Item
        </button>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-black text-white p-3"
        >
          {loading ? "Saving..." : "Save Invoice"}
        </button>
      </form>
    </div>
  );
}