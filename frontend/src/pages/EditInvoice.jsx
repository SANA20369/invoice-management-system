import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../api";

export default function EditInvoice() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);

  useEffect(() => {
    API.get("/invoices").then((res) => {
      const invoice = res.data.invoices.find(
        (i) => i._id === id
      );
      setForm(invoice);
    });
  }, [id]);

  const updateItem = (index, field, value) => {
    const updated = [...form.items];
    updated[index][field] = value;
    setForm({ ...form, items: updated });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await API.put(`/invoices/${id}`, form);
    navigate("/invoices");
  };

  if (!form) return <p>Loading...</p>;

  return (
    <div className="max-w-4xl mx-auto bg-white p-8 shadow">
      <h2 className="text-2xl font-bold mb-6">
        Edit Invoice
      </h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        {form.items.map((item, index) => (
          <div
            key={index}
            className="grid grid-cols-4 gap-2"
          >
            <input
              value={item.name}
              className="border p-2"
              onChange={(e) =>
                updateItem(
                  index,
                  "name",
                  e.target.value
                )
              }
            />
            <input
              type="number"
              value={item.quantity}
              className="border p-2"
              onChange={(e) =>
                updateItem(
                  index,
                  "quantity",
                  Number(e.target.value)
                )
              }
            />
            <input
              type="number"
              value={item.unitPrice}
              className="border p-2"
              onChange={(e) =>
                updateItem(
                  index,
                  "unitPrice",
                  Number(e.target.value)
                )
              }
            />
            <input
              type="number"
              value={item.taxPercent}
              className="border p-2"
              onChange={(e) =>
                updateItem(
                  index,
                  "taxPercent",
                  Number(e.target.value)
                )
              }
            />
          </div>
        ))}

        <button
          type="submit"
          className="bg-black text-white px-4 py-2"
        >
          Update Invoice
        </button>
      </form>
    </div>
  );
}