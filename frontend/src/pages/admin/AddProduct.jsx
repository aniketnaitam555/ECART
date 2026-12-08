import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

import {
  PackagePlus,
  Upload,
  X,
  Image as ImageIcon,
  IndianRupee,
  Loader2,
  ArrowLeft,
} from "lucide-react";

import { toast } from "sonner";

const API = `${import.meta.env.VITE_API_URL}/product/addproduct`;

const AddProduct = () => {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    productName: "",
    productDesc: "",
    productPrice: "",
    category: "",
    brand: "",
  });

  const [images, setImages] = useState([]);

  // HANDLE INPUT CHANGE
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // SELECT IMAGES
  const handleImageChange = (e) => {
    const selectedFiles = Array.from(e.target.files || []);

    if (images.length + selectedFiles.length > 5) {
      toast.error("Maximum 5 images allowed");
      e.target.value = "";
      return;
    }

    const validFiles = selectedFiles.filter((file) => {
      if (!file.type.startsWith("image/")) {
        toast.error(`${file.name} is not a valid image`);
        return false;
      }

      if (file.size > 5 * 1024 * 1024) {
        toast.error(`${file.name} exceeds 5 MB`);
        return false;
      }

      return true;
    });

    setImages((prev) => [...prev, ...validFiles]);

    // Allows selecting the same file again
    e.target.value = "";
  };

  // REMOVE IMAGE
  const removeImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  // RESET FORM
  const resetForm = () => {
    setFormData({
      productName: "",
      productDesc: "",
      productPrice: "",
      category: "",
      brand: "",
    });

    setImages([]);
  };

  // SUBMIT PRODUCT
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.productName.trim() ||
      !formData.productDesc.trim() ||
      !formData.category.trim() ||
      !formData.brand.trim() ||
      formData.productPrice === ""
    ) {
      toast.error("Please fill all product details");
      return;
    }

    if (
      !Number.isFinite(Number(formData.productPrice)) ||
      Number(formData.productPrice) < 0
    ) {
      toast.error("Enter a valid product price");
      return;
    }

    if (images.length === 0) {
      toast.error("Please select at least one product image");
      return;
    }

    if (images.length > 5) {
      toast.error("Maximum 5 images allowed");
      return;
    }

    try {
      setLoading(true);

      // Get login token
      const token = localStorage.getItem("accessToken");

      if (!token) {
        toast.error("Please login as admin first");
        navigate("/login");
        return;
      }

      const data = new FormData();

      data.append("productName", formData.productName.trim());
      data.append("productDesc", formData.productDesc.trim());
      data.append("productPrice", formData.productPrice);
      data.append("category", formData.category.trim());
      data.append("brand", formData.brand.trim());

      images.forEach((image) => {
        data.append("productImg", image);
      });

      if (!token) {
        toast.error("Please login as admin first");
        navigate("/login");
        return;
      }

      const response = await axios.post(API, data, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      console.log("ADD PRODUCT RESPONSE:", response.data);

      if (response.data.success) {
        toast.success("Product added successfully!");
        resetForm();
        navigate("/admin/manage-products");
      } else {
        toast.error(response.data.message || "Product upload failed");
      }
      if (response.data.success) {
        toast.success("Product added successfully!");

        resetForm();

        navigate("/admin/manage-products");
      }
    } catch (error) {
      console.error("Add Product Error:", error);

      console.log("Backend Error:", error.response?.data);

      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Failed to add product",
      );
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-8">
      <main className="ml-64 min-h-screen p-5 md:p-8">
      <div className="max-w-5xl mx-auto">
        {/* HEADER */}
        <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-800 flex items-center gap-2">
              <PackagePlus className="text-green-600" />
              Add New Product
            </h1>

            <p className="text-gray-500 mt-2">
              Add a new product to your ECART store.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/admin/manage-products")}
            className="flex items-center gap-2 bg-white border px-4 py-2 rounded-lg hover:bg-gray-50"
          >
            <ArrowLeft size={18} />
            Manage Products
          </button>
        </div>

        {/* FORM CARD */}
        <div className="bg-white rounded-2xl shadow-sm border p-5 md:p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* PRODUCT NAME */}
            <div>
              <label className="block font-semibold text-gray-700 mb-2">
                Product Name *
              </label>

              <input
                type="text"
                name="productName"
                value={formData.productName}
                onChange={handleChange}
                placeholder="Enter product name"
                className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-green-500"
                required
              />
            </div>

            {/* DESCRIPTION */}
            <div>
              <label className="block font-semibold text-gray-700 mb-2">
                Product Description *
              </label>

              <textarea
                name="productDesc"
                value={formData.productDesc}
                onChange={handleChange}
                placeholder="Enter product description"
                rows="4"
                className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-green-500 resize-none"
                required
              />
            </div>

            {/* PRICE */}
            <div>
              <label className="block font-semibold text-gray-700 mb-2">
                Product Price (₹) *
              </label>

              <div className="relative">
                <IndianRupee
                  size={18}
                  className="absolute left-3 top-3.5 text-gray-400"
                />

                <input
                  type="number"
                  name="productPrice"
                  value={formData.productPrice}
                  onChange={handleChange}
                  placeholder="Enter price"
                  min="0"
                  step="0.01"
                  className="w-full border rounded-lg pl-10 pr-4 py-3 outline-none focus:ring-2 focus:ring-green-500"
                  required
                />
              </div>
            </div>

            {/* BRAND AND CATEGORY */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block font-semibold text-gray-700 mb-2">
                  Brand *
                </label>

                <input
                  type="text"
                  name="brand"
                  value={formData.brand}
                  onChange={handleChange}
                  placeholder="e.g. Samsung, Apple, Nike"
                  className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-green-500"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-2">
                  Category *
                </label>

                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-green-500 bg-white"
                  required
                >
                  <option value="">Select Category</option>
                  <option value="Electronics">Electronics</option>
                  <option value="Mobiles">Mobiles</option>
                  <option value="Laptops">Laptops</option>
                  <option value="Fashion">Fashion</option>
                  <option value="Men">Men</option>
                  <option value="Women">Women</option>
                  <option value="Home">Home</option>
                  <option value="Accessories">Accessories</option>
                  <option value="Beauty">Beauty</option>
                  <option value="Sports">Sports</option>
                </select>
              </div>
            </div>

            {/* IMAGE UPLOAD */}
            <div>
              <label className="block font-semibold text-gray-700 mb-2">
                Product Images *
              </label>

              <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-xl p-8 cursor-pointer hover:border-green-500 hover:bg-green-50 transition">
                <Upload size={35} className="text-green-600 mb-3" />

                <p className="font-semibold text-gray-700">
                  Click to upload product images
                </p>

                <p className="text-sm text-gray-500 mt-1">
                  PNG, JPG, WEBP · Maximum 5 images · 5 MB each
                </p>

                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>

              {/* IMAGE PREVIEW */}
              {images.length > 0 && (
                <div className="mt-5">
                  <div className="flex justify-between mb-3">
                    <p className="font-semibold text-gray-700">
                      Selected Images
                    </p>

                    <span className="text-sm text-gray-500">
                      {images.length}/5
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                    {images.map((image, index) => (
                      <div
                        key={`${image.name}-${index}`}
                        className="relative group"
                      >
                        <img
                          src={URL.createObjectURL(image)}
                          alt={image.name}
                          className="w-full h-32 object-cover rounded-xl border"
                        />

                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          className="absolute top-2 right-2 bg-red-500 text-white p-1.5 rounded-full hover:bg-red-600"
                        >
                          <X size={16} />
                        </button>

                        <p className="text-xs text-gray-500 mt-1 truncate">
                          {image.name}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* SUBMIT BUTTONS */}
            <div className="flex flex-col sm:flex-row gap-4 pt-5 border-t">
              <button
                type="button"
                onClick={resetForm}
                disabled={loading}
                className="flex-1 border border-gray-300 rounded-lg py-3 font-semibold hover:bg-gray-50 disabled:opacity-50"
              >
                Reset Form
              </button>

              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-green-600 text-white rounded-lg py-3 font-semibold hover:bg-green-700 flex justify-center items-center gap-2 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 size={20} className="animate-spin" />
                    Uploading Product...
                  </>
                ) : (
                  <>
                    <PackagePlus size={20} />
                    Add Product
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
      </main>
    </div>
  );
};

export default AddProduct;
