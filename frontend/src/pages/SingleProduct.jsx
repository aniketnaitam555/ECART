import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useNavigate, Link } from "react-router-dom";
import { ShoppingCart, Plus, Minus, Package, Loader2 } from "lucide-react";
import { toast } from "sonner";
import ProductImg from "@/components/ProductImg";
import ProductDesc from "@/components/ProductDesc";

const SingleProduct = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [cartLoading, setCartLoading] = useState(false);

  // FETCH SINGLE PRODUCT
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);

        const response = await axios.get(
          `${import.meta.env.VITE_API_URL}/product/getproduct/${id}`,
        );

        setProduct(response.data.product);
      } catch (error) {
        console.error("Product fetch error:", error);
        toast.error("Unable to load product");
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  // ADD TO CART
  const handleAddToCart = async () => {
    try {
      const token = localStorage.getItem("accessToken");

      if (!token) {
        toast.error("Please login to add products to cart");
        navigate("/login");
        return;
      }

      setCartLoading(true);

      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/cart/add`,
        {
          productId: product._id,
          quantity: quantity,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (response.data.success) {
        toast.success("Product added to cart successfully");
        window.dispatchEvent(new Event("cartUpdated"));
      }
    } catch (error) {
      console.error("Add to cart error:", error);

      toast.error(
        error.response?.data?.message || "Failed to add product to cart",
      );
    } finally {
      setCartLoading(false);
    }
  };

  // LOADING SCREEN
  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Loader2 className="animate-spin text-green-600" size={40} />
      </div>
    );
  }

  // PRODUCT NOT FOUND
  if (!product) {
    return (
      <div className="text-center py-20">
        <Package size={60} className="mx-auto text-gray-300" />

        <h2 className="text-2xl font-bold mt-4">Product not found</h2>

        <button
          onClick={() => navigate("/products")}
          className="mt-5 bg-green-600 text-white px-5 py-2 rounded-lg"
        >
          Back to Products
        </button>
      </div>
    );
  }

  // PRODUCT IMAGE
  const productImg = product.productImg?.[0]?.url;

  // PRODUCT PRICE
  const price = Number(product.productPrice);

  const formattedPrice = Number.isFinite(price)
    ? `₹${price.toLocaleString("en-IN")}`
    : "Price unavailable";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* BREADCRUMB */}

      {/* CUSTOM BREADCRUMB */}
      <div className="flex items-center gap-3 mb-8 text-sm sm:text-base flex-wrap">
        <Link to="/" className="text-gray-500 hover:text-green-600 transition">
          Home
        </Link>

        <span className="text-gray-400">›</span>

        <Link
          to="/products"
          className="text-gray-500 hover:text-green-600 transition"
        >
          Products
        </Link>

        <span className="text-gray-400">›</span>

        <span className="font-semibold text-gray-900 max-w-[300px] truncate">
          {product?.productName || "Product"}
        </span>
      </div>

      {/* PRODUCT CONTAINER */}
      <div className="">
        {/* IMAGE SECTION */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          <ProductImg images={product.productImg} />
          <ProductDesc
            product={product}
            quantity={quantity}
            setQuantity={setQuantity}
            handleAddToCart={handleAddToCart}
            cartLoading={cartLoading}
          />
        </div>
      </div>
    </div>
  );
};

export default SingleProduct;
