
import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Search,
  Pencil,
  Trash2,
  Package,
  RefreshCw,
  X,
  Save,
  IndianRupee,
} from "lucide-react";
import { toast } from "sonner";

const API = `${import.meta.env.VITE_API_URL}/product`;

const ManageProducts = () => {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [editingProduct, setEditingProduct] = useState(null);

  const [formData, setFormData] = useState({
    productName: "",
    productDesc: "",
    productPrice: "",
    category: "",
    brand: "",
  });

  const token = localStorage.getItem("accessToken");

  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  // FETCH ALL PRODUCTS
  const fetchProducts = async () => {
    try {
      setLoading(true);

      const response = await axios.get(
        `${API}/getallproducts`
      );

      const productList =
        response.data.products ||
        response.data.data ||
        [];

      setProducts(productList);

    } catch (error) {
      console.error(error);
      toast.error(
        error.response?.data?.message ||
        "Failed to fetch products"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // OPEN EDIT MODAL
  const handleEdit = (product) => {
    setEditingProduct(product);

    setFormData({
      productName: product.productName || "",
      productDesc: product.productDesc || "",
      productPrice: product.productPrice ?? "",
      category: product.category || "",
      brand: product.brand || "",
    });
  };

  // INPUT CHANGE
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // UPDATE PRODUCT
  const handleUpdate = async (e) => {
    e.preventDefault();

    if (!editingProduct) return;

    if (
      !formData.productName.trim() ||
      !formData.category.trim() ||
      !formData.brand.trim() ||
      !formData.productDesc.trim() ||
      formData.productPrice === "" ||
      Number(formData.productPrice) < 0
    ) {
      toast.error("Please enter valid product details");
      return;
    }

    try {
      setSaving(true);

      const response = await axios.put(
        `${API}/update/${editingProduct._id}`,
        {
          ...formData,
          productPrice: Number(formData.productPrice),
        },
        config
      );

      if (response.data.success) {
        toast.success("Product updated successfully!");

        setEditingProduct(null);

        await fetchProducts();
      }

    } catch (error) {
      console.error(error);

      toast.error(
        error.response?.data?.message ||
        "Unable to update product"
      );
    } finally {
      setSaving(false);
    }
  };

  // DELETE PRODUCT
  const handleDelete = async (productId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmDelete) return;

    try {
      setDeletingId(productId);

      const response = await axios.delete(
        `${API}/delete/${productId}`,
        config
      );

      if (response.data.success) {
        setProducts((prev) =>
          prev.filter((product) => product._id !== productId)
        );

        toast.success("Product deleted successfully!");
      }

    } catch (error) {
      console.error(error);

      toast.error(
        error.response?.data?.message ||
        "Unable to delete product"
      );
    } finally {
      setDeletingId(null);
    }
  };

  // SEARCH FILTER
  const filteredProducts = products.filter((product) => {
    const keyword = search.toLowerCase();

    return (
      product.productName?.toLowerCase().includes(keyword) ||
      product.brand?.toLowerCase().includes(keyword) ||
      product.category?.toLowerCase().includes(keyword)
    );
  });

  return (
    <div className="min-h-screen bg-gray-100 p-5 md:p-8">
      <main className="ml-64 min-h-screen p-5 md:p-8">
        {/* Header */}
      {/* HEADER */}
      <div className="flex flex-wrap justify-between items-center gap-4 mb-8">

        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
            Manage Products
          </h1>

          <p className="text-gray-500 mt-1">
            Manage, update and delete your ECART products.
          </p>
        </div>

        <button
          onClick={fetchProducts}
          disabled={loading}
          className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50"
        >
          <RefreshCw
            size={18}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>

      </div>

      {/* PRODUCT COUNT */}
      <div className="bg-white rounded-xl shadow-sm p-5 mb-6 flex items-center gap-4">

        <div className="bg-green-100 p-3 rounded-lg">
          <Package className="text-green-600" size={28} />
        </div>

        <div>
          <p className="text-gray-500 text-sm">
            Total Products
          </p>

          <h2 className="text-2xl font-bold text-gray-800">
            {products.length}
          </h2>
        </div>

      </div>

      {/* SEARCH */}
      <div className="bg-white p-4 rounded-xl shadow-sm mb-6">

        <div className="relative">

          <Search
            className="absolute left-3 top-3 text-gray-400"
            size={20}
          />

          <input
            type="text"
            placeholder="Search by product name, brand or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full border rounded-lg pl-11 pr-4 py-3 outline-none focus:ring-2 focus:ring-green-500"
          />

        </div>

      </div>

      {/* PRODUCTS TABLE */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">

        {loading ? (
          <div className="p-12 text-center text-gray-500">
            Loading products...
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="p-12 text-center">

            <Package
              size={45}
              className="mx-auto text-gray-300 mb-3"
            />

            <h3 className="text-lg font-semibold text-gray-700">
              No Products Found
            </h3>

            <p className="text-gray-500">
              Try another search or add a new product.
            </p>

          </div>
        ) : (

          <div className="overflow-x-auto">

            <table className="w-full text-left min-w-212.5">

              <thead className="bg-gray-50 border-b">

                <tr>
                  <th className="p-4">Product</th>
                  <th className="p-4">Brand</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Price</th>
                  <th className="p-4 text-center">Actions</th>
                </tr>

              </thead>

              <tbody>

                {filteredProducts.map((product) => (

                  <tr
                    key={product._id}
                    className="border-b hover:bg-gray-50"
                  >

                    {/* PRODUCT */}
                    <td className="p-4">

                      <div className="flex items-center gap-3">

                        <img
                          src={
                            product.productImg?.[0]?.url ||
                            "/default.png"
                          }
                          alt={product.productName}
                          className="w-14 h-14 object-cover rounded-lg border"
                        />

                        <div>
                          <p className="font-semibold text-gray-800">
                            {product.productName}
                          </p>

                          <p className="text-xs text-gray-400">
                            ID: {product._id.slice(-8)}
                          </p>
                        </div>

                      </div>

                    </td>

                    <td className="p-4 text-gray-600">
                      {product.brand}
                    </td>

                    <td className="p-4">
                      <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs">
                        {product.category}
                      </span>
                    </td>

                    <td className="p-4 font-semibold text-gray-800">
                      ₹{Number(product.productPrice).toLocaleString("en-IN")}
                    </td>

                    {/* ACTION BUTTONS */}
                    <td className="p-4">

                      <div className="flex justify-center gap-3">

                        <button
                          onClick={() => handleEdit(product)}
                          className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100"
                          title="Edit Product"
                        >
                          <Pencil size={18} />
                        </button>

                        <button
                          onClick={() => handleDelete(product._id)}
                          disabled={deletingId === product._id}
                          className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 disabled:opacity-50"
                          title="Delete Product"
                        >
                          {deletingId === product._id ? (
                            "..."
                          ) : (
                            <Trash2 size={18} />
                          )}
                        </button>

                      </div>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>
        )}

      </div>

      {/* EDIT PRODUCT MODAL */}
      {editingProduct && (

        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">

          <div className="bg-white w-full max-w-xl rounded-2xl shadow-xl max-h-[90vh] overflow-y-auto">

            {/* MODAL HEADER */}
            <div className="flex justify-between items-center p-5 border-b">

              <div>
                <h2 className="text-xl font-bold text-gray-800">
                  Edit Product
                </h2>

                <p className="text-sm text-gray-500">
                  Update product information
                </p>
              </div>

              <button
                onClick={() => setEditingProduct(null)}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <X size={22} />
              </button>

            </div>

            {/* FORM */}
            <form onSubmit={handleUpdate} className="p-5 space-y-4">

              {/* IMAGE PREVIEW */}
              <div className="flex justify-center">

                <img
                  src={
                    editingProduct.productImg?.[0]?.url ||
                    "/default.png"
                  }
                  alt="Product"
                  className="w-24 h-24 object-cover rounded-xl border"
                />

              </div>

              {/* PRODUCT NAME */}
              <div>
                <label className="block text-sm font-semibold mb-2">
                  Product Name
                </label>

                <input
                  name="productName"
                  value={formData.productName}
                  onChange={handleChange}
                  className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-green-500"
                  required
                />
              </div>

              {/* DESCRIPTION */}
              <div>
                <label className="block text-sm font-semibold mb-2">
                  Description
                </label>

                <textarea
                  name="productDesc"
                  value={formData.productDesc}
                  onChange={handleChange}
                  rows="3"
                  className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-green-500"
                  required
                />
              </div>

              {/* PRICE */}
              <div>
                <label className="block text-sm font-semibold mb-2">
                  Price (₹)
                </label>

                <div className="relative">
                  <IndianRupee
                    size={17}
                    className="absolute left-3 top-3.5 text-gray-400"
                  />

                  <input
                    type="number"
                    name="productPrice"
                    value={formData.productPrice}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
                    className="w-full border rounded-lg p-3 pl-10 outline-none focus:ring-2 focus:ring-green-500"
                    required
                  />
                </div>
              </div>

              {/* BRAND */}
              <div>
                <label className="block text-sm font-semibold mb-2">
                  Brand
                </label>

                <input
                  name="brand"
                  value={formData.brand}
                  onChange={handleChange}
                  className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-green-500"
                  required
                />
              </div>

              {/* CATEGORY */}
              <div>
                <label className="block text-sm font-semibold mb-2">
                  Category
                </label>

                <input
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-green-500"
                  required
                />
              </div>

              {/* BUTTONS */}
              <div className="flex gap-3 pt-3">

                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="flex-1 border border-gray-300 rounded-lg py-3 font-semibold hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 bg-green-600 text-white rounded-lg py-3 font-semibold hover:bg-green-700 flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Save size={18} />
                  {saving ? "Updating..." : "Save Changes"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}
      </main>
    </div>
  );
};

export default ManageProducts;
