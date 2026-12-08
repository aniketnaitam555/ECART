
import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Package, Trash2, Loader2, RefreshCw } from "lucide-react";

const AdminProduct = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchProducts = async () => {
    try {
      setLoading(true);

      const res = await axios.get(
        `${import.meta.env.VITE_API_URL}/product/getallproducts`
      );

      setProducts(res.data.products || []);
    } catch (error) {
      console.error(error);
      toast.error("Unable to fetch products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) {
      return;
    }

    try {
      const token = localStorage.getItem("accessToken");

      const res = await axios.delete(
        `${import.meta.env.VITE_API_URL}/product/deleteproduct/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (res.data.success) {
        toast.success("Product deleted successfully");
        setProducts((prev) => prev.filter((p) => p._id !== id));
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "Delete failed");
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="animate-spin text-pink-600" size={35} />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-5 sm:p-8">

      <div className="flex justify-between items-center mb-7 gap-3">
        <div>
          <h1 className="text-2xl font-bold">Manage Products</h1>
          <p className="text-gray-500 text-sm mt-1">
            Total Products: {products.length}
          </p>
        </div>

        <button
          onClick={fetchProducts}
          className="flex items-center gap-2 border rounded-lg px-3 py-2 hover:bg-gray-100"
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      <div className="bg-white border rounded-xl overflow-x-auto shadow-sm">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="p-4">Image</th>
              <th className="p-4">Product</th>
              <th className="p-4">Brand</th>
              <th className="p-4">Category</th>
              <th className="p-4">Price</th>
              <th className="p-4">Action</th>
            </tr>
          </thead>

          <tbody>
            {products.map((product) => (
              <tr key={product._id} className="border-t hover:bg-gray-50">
                <td className="p-4">
                  <img
                    src={product.productImg?.[0]?.url || "/default.png"}
                    alt={product.productName}
                    className="w-14 h-14 object-contain rounded"
                  />
                </td>

                <td className="p-4 font-semibold">
                  {product.productName}
                </td>

                <td className="p-4">{product.brand || "-"}</td>
                <td className="p-4">{product.category || "-"}</td>

                <td className="p-4 font-semibold">
                  ₹{Number(product.productPrice || 0).toLocaleString("en-IN")}
                </td>

                <td className="p-4">
                  <button
                    onClick={() => handleDelete(product._id)}
                    className="flex items-center gap-1 text-red-600 hover:text-red-800"
                  >
                    <Trash2 size={17} />
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {products.length === 0 && (
          <div className="text-center p-10 text-gray-500">
            <Package size={35} className="mx-auto mb-2" />
            No products found
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminProduct;
