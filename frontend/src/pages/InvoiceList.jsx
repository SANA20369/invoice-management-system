import { useEffect, useState } from "react";
import API from "../api";
import { Link } from "react-router-dom";

export default function InvoiceList() {
  const [invoices, setInvoices] = useState([]);
  const [status, setStatus] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(false);

  const fetchInvoices = async () => {
    setLoading(true);

    const { data } = await API.get("/invoices", {
      params: { status, startDate, endDate, page, limit: 5 },
    });

    setInvoices(data.invoices || []);
    setPages(data.pages || 1);
    setLoading(false);
  };

  useEffect(() => {
    fetchInvoices();
  }, [status, startDate, endDate, page]);

  const toggleStatus = async (id, currentStatus) => {
    await API.put(`/invoices/${id}/status`, {
      status: currentStatus === "Paid" ? "Unpaid" : "Paid",
    });
    fetchInvoices();
  };

  const deleteInvoice = async (id) => {
    if (window.confirm("Delete this invoice?")) {
      await API.delete(`/invoices/${id}`);
      fetchInvoices();
    }
  };

  // ✅ CORRECT PDF DOWNLOAD FUNCTION
const downloadPDF = async (id) => {
  try {
    const response = await API.get(`/invoices/${id}/pdf`, {
      responseType: "blob",
    });

    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "invoice.pdf");
    document.body.appendChild(link);
    link.click();
  } catch (err) {
    alert("Failed to download PDF");
  }
};

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Invoices</h1>
        <Link
          to="/create-invoice"
          className="bg-black text-white px-4 py-2"
        >
          + New Invoice
        </Link>
      </div>

      {/* FILTERS */}
      <div className="flex gap-4 flex-wrap">
        <select
          className="border p-2"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">All</option>
          <option value="Paid">Paid</option>
          <option value="Unpaid">Unpaid</option>
        </select>

        <input
          type="date"
          className="border p-2"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
        />

        <input
          type="date"
          className="border p-2"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
        />
      </div>

      {loading ? (
        <p>Loading invoices...</p>
      ) : (
        <table className="w-full border">
          <thead className="bg-black text-white">
            <tr>
              <th>Number</th>
              <th>Client</th>
              <th>Total</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {invoices.map((inv) => (
              <tr key={inv._id} className="border-b text-center">
                <td>{inv.invoiceNumber}</td>
                <td>{inv.client?.name}</td>
                <td>₹{inv.grandTotal}</td>
                <td>{inv.status}</td>
                <td className="space-x-2 py-2">
                  <Link
                    to={`/edit-invoice/${inv._id}`}
                    className="bg-yellow-500 text-white px-2 py-1"
                  >
                    Edit
                  </Link>

                  <button
                    onClick={() =>
                      toggleStatus(inv._id, inv.status)
                    }
                    className="bg-blue-600 text-white px-2 py-1"
                  >
                    Toggle
                  </button>

                  {/* ✅ FIXED PDF BUTTON */}
<button
  onClick={() => downloadPDF(inv._id)}
  className="bg-green-600 text-white px-2 py-1"
>
  PDF
</button>

                  <button
                    onClick={() => deleteInvoice(inv._id)}
                    className="bg-red-600 text-white px-2 py-1"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* PAGINATION */}
      <div className="flex gap-2">
        {[...Array(pages)].map((_, index) => (
          <button
            key={index}
            className={`px-3 py-1 border ${
              page === index + 1 ? "bg-black text-white" : ""
            }`}
            onClick={() => setPage(index + 1)}
          >
            {index + 1}
          </button>
        ))}
      </div>
    </div>
  );
}
