import React, { useState, useEffect, useMemo, useCallback } from "react";

import axios from "axios";

import {
  Home,
  Search,
  ShoppingCart,
  SlidersHorizontal,
  RefreshCw,
  Package,
  LayoutDashboard,
  LogOut,
} from "lucide-react";

import ecartLogo from "../assets/ecart.png";
import ProductCard from "../components/ProductCard";
import FilterSidebar from "../components/FilterSidebar";
import { Link } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { setUser } from "../redux/userSlice";

const API_URL = `${import.meta.env.VITE_API_URL}/product/getallproducts`;

const Products = () => {
  // Products
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Search and filters
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedBrands, setSelectedBrands] = useState([]);

  const [priceRange, setPriceRange] = useState({
    min: 0,
    max: null,
  });
  const dispatch = useDispatch();
  const navigate = useNavigate();
  // Mobile filters
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Cart
  const [cart, setCart] = useState([]);

  // Fetch products
  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(API_URL);
      setProducts(response.data.products || []);
    } catch (err) {
      console.error("Product fetching error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to fetch products. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Categories
  const categories = useMemo(() => {
    return [
      ...new Set(products.map((product) => product.category).filter(Boolean)),
    ];
  }, [products]);

  // Brands
  const brands = useMemo(() => {
    return [
      ...new Set(products.map((product) => product.brand).filter(Boolean)),
    ];
  }, [products]);

  // Maximum price
  const maxPrice = useMemo(() => {
    return Math.max(
      0,
      ...products.map((product) => Number(product.productPrice) || 0),
    );
  }, [products]);

  // Filter products
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const productPrice = Number(product.productPrice) || 0;
      const searchTerm = search.toLowerCase().trim();

      // Search
      const matchesSearch =
        (product.productName || "").toLowerCase().includes(searchTerm) ||
        (product.brand || "").toLowerCase().includes(searchTerm);

      // Category
      const matchesCategory =
        selectedCategory === "All" || product.category === selectedCategory;

      // Brand
      const matchesBrand =
        selectedBrands.length === 0 || selectedBrands.includes(product.brand);

      // Price
      const minPrice = Number(priceRange.min) || 0;

      const maxAllowedPrice =
        priceRange.max === null || priceRange.max === ""
          ? Infinity
          : Number(priceRange.max);

      const matchesPrice =
        productPrice >= minPrice && productPrice <= maxAllowedPrice;

      return matchesSearch && matchesCategory && matchesBrand && matchesPrice;
    });
  }, [products, search, selectedCategory, selectedBrands, priceRange]);

  // Add to cart
  const handleAddToCart = (product) => {
    setCart((previousCart) => {
      const existingProduct = previousCart.find(
        (item) => item._id === product._id,
      );

      if (existingProduct) {
        return previousCart.map((item) =>
          item._id === product._id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }

      return [...previousCart, { ...product, quantity: 1 }];
    });
  };

  // Cart count
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  // Brand selection
  const handleBrandToggle = (brand) => {
    setSelectedBrands((previousBrands) =>
      previousBrands.includes(brand)
        ? previousBrands.filter((item) => item !== brand)
        : [...previousBrands, brand],
    );
  };

  // Price change
  const handlePriceChange = (type, value) => {
    setPriceRange((previousRange) => ({
      ...previousRange,
      [type]: value,
    }));
  };

  // Reset filters
  const handleResetFilters = () => {
    setSearch("");
    setSelectedCategory("All");
    setSelectedBrands([]);
    setPriceRange({ min: 0, max: null });
  };

  const userState = useSelector((state) => state.user);
  const user = userState?.user ?? null;
  // CHECK ADMIN
  const isAdmin =
    user?.role?.toLowerCase() === "admin" || user?.isAdmin === true;

  // LOGOUT
  const handleLogout = async () => {
    try {
      const token = localStorage.getItem("accessToken");

      if (token) {
        await axios.post(
          `${import.meta.env.VITE_API_URL}/user/logout`,
          {},
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
            },
          },
        );
      }
    } catch (error) {
      console.log("Logout API error:", error.response?.data || error.message);
    } finally {
      localStorage.removeItem("accessToken");

      dispatch(setUser(null));
      localStorage.removeItem("accessToken");

      navigate("/login");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-9xl mx-auto px-4 ">
          {/* Navbar */}
          <nav className="w-full bg-white border-b border-gray-100 shadow-sm bg-linear-to-r from-blue-150 via-indigo-200 to-purple-250">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3">
              <div className="flex items-center justify-between gap-4">
                {/* LOGO */}
                <Link to="/" className="flex items-center shrink-0">
                  <img
                    src={ecartLogo}
                    alt="ECART Logo"
                    className="h-10 sm:h-12 w-auto object-contain"
                  />
                </Link>

                {/* NAVIGATION */}
                <div className="flex items-center gap-3 sm:gap-6">
                  {/* HOME */}
                  <Link
                    to="/"
                    className="flex items-center gap-1.5 text-gray-600 hover:text-pink-600 font-medium transition"
                  >
                    <Home size={18} className="hidden sm:block" />
                    <span>Home</span>
                  </Link>

                  {/* PRODUCTS */}
                  <Link
                    to="/products"
                    className="flex items-center gap-1.5 text-green-600 hover:text-pink-600 font-medium transition"
                  >
                    <Package size={18} className="hidden sm:block" />
                    <span>Products</span>
                  </Link>

                  {/* ADMIN DASHBOARD */}
                  {isAdmin && (
                    <Link
                      to="/admin/dashboard"
                      className="flex items-center gap-1.5 text-gray-800 hover:text-pink-600 font-medium transition"
                    >
                      <LayoutDashboard size={18} className="hidden sm:block" />
                      <span>Dashboard</span>
                    </Link>
                  )}

                  {/* CART */}
                  <Link
                    to="/cart"
                    className="relative flex items-center gap-2 text-gray-800 hover:text-pink-600 transition"
                  >
                    <ShoppingCart size={22} />

                    <span className="hidden sm:inline font-medium">Cart</span>

                    {/* CART BADGE */}
                    {cartCount > 0 && (
                      <span className="absolute -top-2 -right-3 bg-pink-600 text-white text-[10px] font-bold min-w-5 h-5 px-1 rounded-full flex items-center justify-center">
                        {cartCount}
                      </span>
                    )}
                  </Link>

                  {/* USER + LOGOUT */}
                  {user ? (
                    <div className="flex items-center gap-2 sm:gap-4">
                      <span className="hidden sm:block font-medium text-gray-700 whitespace-nowrap">
                        Hello, {user.firstName || "User"}
                      </span>

                      {/* LOGOUT */}
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex items-center gap-1.5 border border-pink-600 text-pink-600 px-3 sm:px-4 py-2 rounded-full hover:bg-pink-600 hover:text-white transition"
                      >
                        <LogOut size={16} />
                        <span>Logout</span>
                      </button>
                    </div>
                  ) : (
                    /* LOGIN */
                    <Link
                      to="/login"
                      className="border border-pink-600 text-pink-600 px-4 py-2 rounded-full hover:bg-pink-600 hover:text-white transition"
                    >
                      Login
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </nav>

          {/* Search and Filter */}
          <div className="flex gap-3 mt-5">
            {/* Search */}
            <div className="relative flex-1">
              <Search
                size={20}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                placeholder="Search products, brands..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-green-500 bg-gray-50"
              />
            </div>

            {/* Mobile Filter Button */}
            <button
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden flex items-center gap-2 px-4 rounded-xl bg-green-600 text-white font-medium hover:bg-green-700 transition"
            >
              <SlidersHorizontal size={19} />
              Filter
            </button>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Mobile Overlay */}
        {mobileFiltersOpen && (
          <button
            aria-label="Close filters"
            onClick={() => setMobileFiltersOpen(false)}
            className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          />
        )}

        {/* Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)] gap-6">
          {/* Sidebar */}
          <aside
            className={
              mobileFiltersOpen
                ? "fixed inset-y-0 left-0 z-50 w-[min(88vw,340px)] overflow-y-auto bg-gray-50 p-4 shadow-xl lg:static lg:w-auto lg:overflow-visible lg:bg-transparent lg:p-0 lg:shadow-none"
                : "hidden lg:block"
            }
          >
            <FilterSidebar
              categories={categories}
              brands={brands}
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
              selectedBrands={selectedBrands}
              onBrandToggle={handleBrandToggle}
              priceRange={priceRange}
              onPriceChange={handlePriceChange}
              maxPrice={maxPrice}
              onReset={handleResetFilters}
              onClose={() => setMobileFiltersOpen(false)}
            />
          </aside>

          {/* Products Section */}
          <section className="min-w-0">
            {/* Heading */}
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  All Products
                </h2>

                <p className="text-sm text-gray-500 mt-1">
                  {filteredProducts.length} products found
                </p>
              </div>

              <span className="hidden sm:block text-sm text-gray-500">
                Showing {filteredProducts.length} results
              </span>
            </div>

            {/* Loading */}
            {loading && (
              <div className="flex justify-center items-center py-32">
                <RefreshCw className="animate-spin text-green-600" size={30} />

                <span className="ml-3 text-gray-500">Loading products...</span>
              </div>
            )}

            {/* Error */}
            {!loading && error && (
              <div className="bg-white border border-red-200 rounded-2xl p-10 text-center">
                <p className="text-red-600 mb-5">{error}</p>

                <button
                  onClick={fetchProducts}
                  className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition"
                >
                  Try Again
                </button>
              </div>
            )}

            {/* Product Grid */}
            {!loading &&
              !error &&
              (filteredProducts.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                  {filteredProducts.map((product) => (
                    <ProductCard
                      key={product._id}
                      product={product}
                      onAddToCart={handleAddToCart}
                    />
                  ))}
                </div>
              ) : (
                <div className="bg-white rounded-2xl border border-gray-200 p-10 sm:p-16 text-center">
                  <Package size={55} className="mx-auto text-gray-300 mb-4" />

                  <h3 className="text-xl font-bold text-gray-800">
                    No Products Found
                  </h3>

                  <p className="text-gray-500 mt-2">
                    Try another search or change your filters.
                  </p>

                  <button
                    onClick={handleResetFilters}
                    className="mt-6 px-6 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition"
                  >
                    Clear Filters
                  </button>
                </div>
              ))}
          </section>
        </div>
      </main>
    </div>
  );
};

export default Products;
