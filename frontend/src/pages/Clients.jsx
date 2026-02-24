import { useEffect, useState } from "react";
import API from "../api";

const states = [
  "West Bengal",
  "Karnataka",
  "Maharashtra",
  "Delhi",
  "Tamil Nadu"
];

export default function Clients() {
  const [clients, setClients] = useState([]);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const clientsPerPage = 5;

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    gstPercent: "",
    state: ""
  });

  const fetchClients = async () => {
    const res = await API.get("/clients");
    setClients(res.data);
  };

  useEffect(() => {
    fetchClients();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name || !form.email || !form.state) {
      alert("Name, Email & State required");
      return;
    }

    if (editingId) {
      await API.put(`/clients/${editingId}`, form);
    } else {
      await API.post("/clients", form);
    }

    setForm({
      name: "",
      email: "",
      phone: "",
      address: "",
      gstPercent: "",
      state: ""
    });

    setEditingId(null);
    fetchClients();
  };

  const handleEdit = (client) => {
    setForm(client);
    setEditingId(client._id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (window.confirm("Delete this client?")) {
      await API.delete(`/clients/${id}`);
      fetchClients();
    }
  };

  // 🔍 Search Filter
  const filteredClients = clients.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.email.toLowerCase().includes(search.toLowerCase())
  );

  // 📄 Pagination
  const indexOfLast = currentPage * clientsPerPage;
  const indexOfFirst = indexOfLast - clientsPerPage;
  const currentClients = filteredClients.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(filteredClients.length / clientsPerPage);

  return (
    <div className="space-y-6">

      <h1 className="text-3xl font-bold text-indigo-600">
        Clients Management
      </h1>

      {/* FORM */}
      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded-2xl shadow-lg grid grid-cols-2 gap-4"
      >
        <input
          placeholder="Name"
          value={form.name}
          onChange={e => setForm({ ...form, name: e.target.value })}
          className="border p-2 rounded-lg"
        />

        <input
          placeholder="Email"
          value={form.email}
          onChange={e => setForm({ ...form, email: e.target.value })}
          className="border p-2 rounded-lg"
        />

        <input
          placeholder="Phone"
          value={form.phone}
          onChange={e => setForm({ ...form, phone: e.target.value })}
          className="border p-2 rounded-lg"
        />

        <input
          placeholder="Address"
          value={form.address}
          onChange={e => setForm({ ...form, address: e.target.value })}
          className="border p-2 rounded-lg"
        />

        {/* GST % Dropdown */}
        <select
          value={form.gstPercent}
          onChange={e => setForm({ ...form, gstPercent: e.target.value })}
          className="border p-2 rounded-lg"
        >
          <option value="">Select GST %</option>
          <option value="5">5%</option>
          <option value="12">12%</option>
          <option value="18">18%</option>
          <option value="28">28%</option>
        </select>

        <select
          value={form.state}
          onChange={e => setForm({ ...form, state: e.target.value })}
          className="border p-2 rounded-lg"
        >
          <option value="">Select State</option>
          {states.map(s => (
            <option key={s}>{s}</option>
          ))}
        </select>

        <button className="col-span-2 bg-indigo-600 hover:bg-indigo-700 text-white p-2 rounded-lg transition">
          {editingId ? "Update Client" : "Add Client"}
        </button>
      </form>

      {/* SEARCH */}
      <input
        type="text"
        placeholder="Search by name or email..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full border p-2 rounded-lg shadow-sm"
      />

      {/* TABLE */}
      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        <table className="w-full">
          <thead className="bg-indigo-50">
            <tr>
              <th className="p-3 text-left">Name</th>
              <th className="p-3 text-left">Email</th>
              <th className="p-3 text-left">GST %</th>
              <th className="p-3 text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {currentClients.map(c => (
              <tr
                key={c._id}
                className="border-t hover:bg-gray-50 transition duration-200"
              >
                <td className="p-3">{c.name}</td>
                <td className="p-3">{c.email}</td>
                <td className="p-3">{c.gstPercent ? `${c.gstPercent}%` : "-"}</td>
                <td className="p-3 text-center space-x-2">
                  <button
                    onClick={() => handleEdit(c)}
                    className="bg-yellow-400 px-3 py-1 rounded text-white hover:bg-yellow-500 transition"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(c._id)}
                    className="bg-red-500 px-3 py-1 rounded text-white hover:bg-red-600 transition"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* PAGINATION */}
      <div className="flex justify-center space-x-2">
        {[...Array(totalPages)].map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrentPage(i + 1)}
            className={`px-3 py-1 rounded ${
              currentPage === i + 1
                ? "bg-indigo-600 text-white"
                : "bg-gray-200"
            }`}
          >
            {i + 1}
          </button>
        ))}
      </div>

    </div>
  );
}