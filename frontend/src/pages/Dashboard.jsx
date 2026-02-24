import { useEffect, useState } from "react";
import API from "../api";
import CountUp from "react-countup";
import { saveAs } from "file-saver";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
} from "recharts";

export default function Dashboard() {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState({
    total: 0,
    paid: 0,
    unpaid: 0,
    revenue: 0,
  });

  const fetchData = async () => {
  try {
    const response = await API.get("/invoices");

    console.log("API RESPONSE:", response.data);

    let invoiceList = [];

    // ✅ Handle all possible backend formats
    if (Array.isArray(response.data)) {
      invoiceList = response.data;
    } else if (Array.isArray(response.data.invoices)) {
      invoiceList = response.data.invoices;
    } else if (Array.isArray(response.data.data)) {
      invoiceList = response.data.data;
    } else {
      invoiceList = [];
    }

    setInvoices(invoiceList);

    const total = invoiceList.length;

    const paid = invoiceList.filter(
      (i) => i.status && i.status.toLowerCase() === "paid"
    ).length;

    const unpaid = invoiceList.filter(
      (i) => i.status && i.status.toLowerCase() === "unpaid"
    ).length;

    const revenue = invoiceList.reduce(
      (sum, i) =>
        sum +
        Number(
          i.totalAmount ||
          i.grandTotal ||
          i.total ||
          0
        ),
      0
    );

    setStats({ total, paid, unpaid, revenue });
    setLoading(false);
  } catch (err) {
    console.error("Dashboard error:", err);
    setInvoices([]);
    setLoading(false);
  }
};
  useEffect(() => {
    fetchData();
  }, []);

  // Monthly Revenue Safe Calculation
  const monthlyData = invoices.reduce((acc, inv) => {
    if (!inv.invoiceDate && !inv.createdAt) return acc;

    const date = inv.invoiceDate || inv.createdAt;

    const month = new Date(date).toLocaleString("default", {
      month: "short",
    });

    const existing = acc.find((m) => m.month === month);

    const amount =
      Number(
        inv.totalAmount ||
          inv.grandTotal ||
          inv.total ||
          0
      );

    if (existing) {
      existing.revenue += amount;
    } else {
      acc.push({ month, revenue: amount });
    }

    return acc;
  }, []);

  const pieData = [
    { name: "Paid", value: stats.paid },
    { name: "Unpaid", value: stats.unpaid },
  ];

  const exportCSV = () => {
    const headers = ["Invoice No", "Status", "Amount"];

    const rows = invoices.map((inv) => [
      inv.invoiceNumber,
      inv.status,
      inv.totalAmount || inv.grandTotal || inv.total || 0,
    ]);

    const csv =
      "data:text/csv;charset=utf-8," +
      [headers, ...rows].map((e) => e.join(",")).join("\n");

    saveAs(encodeURI(csv), "invoices.csv");
  };

  if (loading) {
    return (
      <div className="p-10 text-xl font-bold">
        Loading Dashboard...
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-bold">Dashboard Overview</h1>

        <button
          onClick={exportCSV}
          className="px-4 py-2 bg-green-600 text-white rounded"
        >
          Export CSV
        </button>
      </div>

      <div className="grid grid-cols-4 gap-6 mb-10">
        <Card title="Total Invoices" value={stats.total} />
        <Card title="Paid" value={stats.paid} />
        <Card title="Unpaid" value={stats.unpaid} />

        <div className="p-6 bg-white rounded-xl shadow">
          <p>Revenue</p>
          <h2 className="text-3xl font-bold text-indigo-600">
            ₹<CountUp end={stats.revenue} duration={1.5} />
          </h2>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow mb-10">
        <h2 className="text-xl font-bold mb-4">Revenue Trend</h2>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={monthlyData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey="revenue" stroke="#6366f1" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white p-6 rounded-xl shadow">
        <h2 className="text-xl font-bold mb-4">Invoice Status</h2>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie data={pieData} dataKey="value" outerRadius={100} label>
              <Cell fill="#22c55e" />
              <Cell fill="#ef4444" />
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function Card({ title, value }) {
  return (
    <div className="p-6 bg-white rounded-xl shadow">
      <p>{title}</p>
      <h2 className="text-3xl font-bold text-indigo-600">
        <CountUp end={value} duration={1.5} />
      </h2>
    </div>
  );
}