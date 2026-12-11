
import React, {
  useState,
  useEffect,
  useMemo,
  useCallback,
} from "react";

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
  X,
} from "lucide-react";

import { Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";

import ecartLogo from "../assets/ecart.png";
import ProductCard from "../components/ProductCard";
import FilterSidebar from "../components/FilterSidebar";
import { setUser } from "../redux/userSlice";

const API_URL = `${import.meta.env.VITE_API_URL}/product/getallproducts`;

const Products = () => {
  // ==============================
  // STATES
  // ==============================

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

  // Mobile filter drawer
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Cart
  const [cart, setCart] = useState([]);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Redux user
  const userState = useSelector((state) => state.user);
  const user = userState?.user ?? null;

  // Admin check
  const isAdmin =
    user?.role?.toLowerCase() === "admin" ||
    user?.isAdmin === true;

  // ==============================
  // FETCH PRODUCTS
  // ==============================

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
          "Unable to fetch products. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // ==============================
  // MOBILE FILTER BODY SCROLL
  // ==============================

  useEffect(() => {
    if (!mobileFiltersOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setMobileFiltersOpen(false);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [mobileFiltersOpen]);

  // ==============================
  // CATEGORIES
  // ==============================

  const categories = useMemo(() => {
    return [
      ...new Set(
        products.map((product) => product.category).filter(Boolean)
      ),
    ];
  }, [products]);

  // ==============================
  // BRANDS
  // ==============================

  const brands = useMemo(() => {
    return [
      ...new Set(
        products.map((product) => product.brand).filter(Boolean)
      ),
    ];
  }, [products]);

  // ==============================
  // MAXIMUM PRICE
  // ==============================

  const maxPrice = useMemo(() => {
    return Math.max(
      0,
      ...products.map(
        (product) => Number(product.productPrice) || 0
      )
    );
  }, [products]);

  // ==============================
  // FILTER PRODUCTS
  // ==============================

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const productPrice = Number(product.productPrice) || 0;

      const searchTerm = search.toLowerCase().trim();

      const productName = (product.productName || "").toLowerCase();
      const productBrand = (product.brand || "").toLowerCase();

      const matchesSearch =
        productName.includes(searchTerm) ||
        productBrand.includes(searchTerm);

      const matchesCategory =
        selectedCategory === "All" ||
        product.category === selectedCategory;

      const matchesBrand =
        selectedBrands.length === 0 ||
        selectedBrands.includes(product.brand);

      const minPrice = Number(priceRange.min) || 0;

      const maxAllowedPrice =
        priceRange.max === null || priceRange.max === ""
          ? Infinity
          : Number(priceRange.max);

      const matchesPrice =
        productPrice >= minPrice &&
        productPrice <= maxAllowedPrice;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesBrand &&
        matchesPrice
      );
    });
  }, [
    products,
    search,
    selectedCategory,
    selectedBrands,
    priceRange,
  ]);

  // ==============================
  // ADD TO CART
  // ==============================

  const handleAddToCart = (product) => {
    setCart((previousCart) => {
      const existingProduct = previousCart.find(
        (item) => item._id === product._id
      );

      if (existingProduct) {
        return previousCart.map((item) =>
          item._id === product._id
            ? {
                ...item,
                quantity: item.quantity + 1,
              }
            : item
        );
      }

      return [
        ...previousCart,
        {
          ...product,
          quantity: 1,
        },
      ];
    });
  };

  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  // ==============================
  // FILTER HANDLERS
  // ==============================

  const handleBrandToggle = (brand) => {
    setSelectedBrands((previousBrands) =>
      previousBrands.includes(brand)
        ? previousBrands.filter((item) => item !== brand)
        : [...previousBrands, brand]
    );
  };

  const handlePriceChange = (type, value) => {
    setPriceRange((previousRange) => ({
      ...previousRange,
      [type]: value,
    }));
  };

  const handleResetFilters = () => {
    setSearch("");
    setSelectedCategory("All");
    setSelectedBrands([]);
    setPriceRange({
      min: 0,
      max: null,
    });
  };

  // ==============================
  // LOGOUT
  // ==============================

  const handleLogout = async () => {
    try {
      const token = localStorage.getItem("accessToken");

      if (token) {
        await axios.post(
          `${import.meta.env.VITE_API_URL}/user/logout`,
          {},
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
      }
    } catch (error) {
      console.log(
        "Logout API error:",
        error.response?.data || error.message
      );
    } finally {
      localStorage.removeItem("accessToken");
      dispatch(setUser(null));
      navigate("/login");
    }
  };

  // ==============================
  // RESPONSIVE NAVBAR
  // ==============================

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-gray-50">

      {/* ================= HEADER ================= */}

      <header className="sticky top-0 z-30 w-full bg-white border-b border-gray-200 shadow-sm">

        <nav className="w-full bg-linear-to-r from-blue-100 via-indigo-100 to-purple-100">

          <div className="max-w-[1600px] mx-auto px-3 sm:px-5 lg:px-8">

            <div className="min-h- py-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">

              {/* LOGO */}

              <Link
                to="/"
                className="flex items-center justify-center sm:justify-start shrink-0"
              >
                <img
                  src={ecartLogo}
                  alt="ECART Logo"
                  className="h-9 sm:h-11 lg:h-12 w-auto object-contain"
                />
              </Link>

              {/* NAVIGATION */}

              <div className="flex flex-wrap items-center justify-center gap-x-3 sm:gap-x-5 gap-y-2 text-xs sm:text-sm lg:text-base">

                <Link
                  to="/"
                  className="flex items-center gap-1 text-gray-700 hover:text-pink-600 font-medium transition"
                >
                  <Home size={17} />
                  Home
                </Link>

                <Link
                  to="/products"
                  className="flex items-center gap-1 text-green-700 font-semibold hover:text-pink-600 transition"
                >
                  <Package size={17} />
                  Products
                </Link>

                {isAdmin && (
                  <Link
                    to="/admin"
                    className="flex items-center gap-1 text-gray-700 hover:text-pink-600 font-medium transition"
                  >
                    <LayoutDashboard size={17} />
                    <span className="hidden sm:inline">Dashboard</span>
                    <span className="sm:hidden">Admin</span>
                  </Link>
                )}

                <Link
                  to="/cart"
                  className="relative flex items-center gap-1 text-gray-700 hover:text-pink-600 transition"
                >
                  <ShoppingCart size={20} />
                  <span>Cart</span>

                  {cartCount > 0 && (
                    <span className="absolute -top-2 -right-3 min-w-5 h-5 px-1 flex items-center justify-center rounded-full bg-pink-600 text-white text-[10px] font-bold">
                      {cartCount}
                    </span>
                  )}
                </Link>

                {user ? (
                  <div className="flex items-center gap-2 sm:gap-3">

                    <span className="hidden md:block text-gray-700 font-medium whitespace-nowrap">
                      Hello, {user.firstName || "User"}
                    </span>

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex items-center gap-1 border border-pink-600 text-pink-600 px-3 py-2 rounded-full hover:bg-pink-600 hover:text-white transition"
                    >
                      <LogOut size={15} />
                      Logout
                    </button>

                  </div>
                ) : (
                  <Link
                    to="/login"
                    className="border border-pink-600 text-pink-600 px-3 py-2 rounded-full hover:bg-pink-600 hover:text-white transition"
                  >
                    Login
                  </Link>
                )}

              </div>
            </div>
          </div>
        </nav>

        {/* ================= SEARCH BAR ================= */}

        <div className="max-w-[1600px] mx-auto px-3 sm:px-5 lg:px-8 py-3">

          <div className="flex flex-col sm:flex-row gap-3">

            {/* SEARCH */}

            <div className="relative flex-1 min-w-0">

              <Search
                size={20}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                placeholder="Search products, brands..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full min-w-0 pl-11 pr-4 py-3 text-sm sm:text-base border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-green-500 bg-gray-50"
              />

            </div>

            {/* MOBILE FILTER BUTTON */}

            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-green-600 text-white font-medium hover:bg-green-700 transition"
            >
              <SlidersHorizontal size={19} />
              Filter Products
            </button>

          </div>
        </div>
      </header>

      {/* ================= MAIN CONTENT ================= */}

      <main className="w-full max-w-[1600px] mx-auto px-3 sm:px-5 lg:px-8 py-4 sm:py-6 lg:py-8">

        {/* MOBILE OVERLAY */}

        {mobileFiltersOpen && (
          <button
            type="button"
            aria-label="Close filters"
            onClick={() => setMobileFiltersOpen(false)}
            className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          />
        )}

        {/* ================= PAGE LAYOUT ================= */}

        <div className="grid grid-cols-1 lg:grid-cols-[240px_minmax(0,1fr)] xl:grid-cols-[260px_minmax(0,1fr)] gap-4 lg:gap-6">

          {/* ================= FILTER SIDEBAR ================= */}

          <aside
            className={`
              ${
                mobileFiltersOpen
                  ? "fixed inset-y-0 left-0 z-50 w-[min(88vw,340px)] overflow-y-auto bg-white p-4 shadow-2xl"
                  : "hidden"
              }
              lg:block! lg:static! lg:w-auto!
              lg:max-h-[calc(100vh-40px)]!
              lg:overflow-y-auto!
              lg:bg-transparent!
              lg:p-0!
              lg:shadow-none!
            `}
          >

            {/* MOBILE SIDEBAR HEADER */}

            <div className="flex items-center justify-between mb-4 lg:hidden">

              <h2 className="text-lg font-bold text-gray-800">
                Filters
              </h2>

              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200"
                aria-label="Close filter panel"
              >
                <X size={20} />
              </button>

            </div>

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

          {/* ================= PRODUCTS SECTION ================= */}

          <section className="min-w-0 w-full">

            {/* PRODUCTS HEADING */}

            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 mb-5 sm:mb-6">

              <div>

                <h2 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900">
                  All Products
                </h2>

                <p className="text-xs sm:text-sm text-gray-500 mt-1">
                  {filteredProducts.length} products found
                </p>

              </div>

              <span className="hidden sm:block text-sm text-gray-500">
                Showing {filteredProducts.length} results
              </span>

            </div>

            {/* ================= LOADING ================= */}

            {loading && (
              <div className="flex justify-center items-center py-24 sm:py-32">

                <RefreshCw
                  className="animate-spin text-green-600"
                  size={30}
                />

                <span className="ml-3 text-sm sm:text-base text-gray-500">
                  Loading products...
                </span>

              </div>
            )}

            {/* ================= ERROR ================= */}

            {!loading && error && (
              <div className="bg-white border border-red-200 rounded-2xl p-5 sm:p-10 text-center">

                <p className="text-red-600 text-sm sm:text-base mb-5">
                  {error}
                </p>

                <button
                  type="button"
                  onClick={fetchProducts}
                  className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition"
                >
                  Try Again
                </button>

              </div>
            )}

            {/* ================= PRODUCT GRID ================= */}

            {!loading &&
              !error &&
              (filteredProducts.length > 0 ? (

                <div
                  className="
                    grid
                    grid-cols-2
                    sm:grid-cols-2
                    md:grid-cols-3
                    lg:grid-cols-2
                    xl:grid-cols-3
                    2xl:grid-cols-4
                    gap-2
                    sm:gap-4
                    lg:gap-5
                    min-w-0
                  "
                >

                  {filteredProducts.map((product) => (

                    <div
                      key={product._id}
                      className="min-w-0 w-full"
                    >
                      <ProductCard
                        product={product}
                        onAddToCart={handleAddToCart}
                      />
                    </div>

                  ))}

                </div>

              ) : (

                /* ================= EMPTY STATE ================= */

                <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-12 lg:p-16 text-center">

                  <Package
                    size={50}
                    className="mx-auto text-gray-300 mb-4"
                  />

                  <h3 className="text-lg sm:text-xl font-bold text-gray-800">
                    No Products Found
                  </h3>

                  <p className="text-sm sm:text-base text-gray-500 mt-2">
                    Try another search or change your filters.
                  </p>

                  <button
                    type="button"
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
