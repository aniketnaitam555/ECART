
import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import {
  IndianRupee,
  ShoppingCart,
  TrendingUp,
  Loader2,
  RefreshCw,
} from "lucide-react";

const AdminSales = () => {
  const [sales, setSales] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    monthlySales: [],
  });

  const [loading, setLoading] = useState(true);

  const fetchSales = async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem("accessToken");

      const res = await axios.get(
        `${import.meta.env.VITE_API_URL}/order/admin/sales`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setSales({
        totalRevenue: res.data.totalRevenue || 0,
        totalOrders: res.data.totalOrders || 0,
        monthlySales: res.data.monthlySales || [],
      });
    } catch (error) {
      console.error("Sales error:", error);
      toast.error("Unable to fetch sales data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSales();
  }, []);

  const maxRevenue = Math.max(
    1,
    ...sales.monthlySales.map((item) => Number(item.revenue || 0))
  );

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="animate-spin text-pink-600" size={35} />
      </div>
    );
  }

  const cards = [
    {
      title: "Total Revenue",
      value: `₹${Number(sales.totalRevenue).toLocaleString("en-IN")}`,
      icon: IndianRupee,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "Total Orders",
      value: sales.totalOrders,
      icon: ShoppingCart,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Average Order Value",
      value: `₹${(
        sales.totalRevenue / (sales.totalOrders || 1)
      ).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`,
      icon: TrendingUp,
      color: "bg-purple-100 text-purple-600",
    },
  ];

  return (
    <div className="max-w-7xl mx-auto p-5 sm:p-8">

      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold">Sales & Revenue</h1>
          <p className="text-sm text-gray-500 mt-1">
            ECART business performance
          </p>
        </div>

        <button
          onClick={fetchSales}
          className="border rounded-lg px-3 py-2 flex gap-2 items-center hover:bg-gray-100"
        >
          <RefreshCw size={17} /> Refresh
        </button>
      </div>

      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">

        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="bg-white border rounded-xl p-6 shadow-sm"
            >
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-gray-500 text-sm">{card.title}</p>
                  <h2 className="text-2xl font-bold mt-2">
                    {card.value}
                  </h2>
                </div>

                <div className={`p-4 rounded-xl ${card.color}`}>
                  <Icon size={25} />
                </div>
              </div>
            </div>
          );
        })}

      </div>

      {/* MONTHLY SALES */}
      <div className="bg-white border rounded-xl p-6 mt-8 shadow-sm">

        <h2 className="font-bold text-lg mb-6">
          Monthly Revenue
        </h2>

        {sales.monthlySales.length > 0 ? (
          <div className="space-y-5">
            {sales.monthlySales.map((item, index) => {
              const revenue = Number(item.revenue || 0);
              const percentage = (revenue / maxRevenue) * 100;

              return (
                <div key={`${item.month}-${index}`}>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="font-medium">{item.month}</span>
                    <span className="font-semibold">
                      ₹{revenue.toLocaleString("en-IN")}
                    </span>
                  </div>

                  <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-pink-600 rounded-full"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-center text-gray-500 py-10">
            No monthly sales data available yet.
          </p>
        )}

      </div>
    </div>
  );
};

export default AdminSales;
