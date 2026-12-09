import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  ShoppingCart,
  LogOut,
  Home,
  Package,
  LayoutDashboard,
} from "lucide-react";
import { setUser } from "@/redux/userSlice";
import ecartLogo from "../assets/ecart.png";
import { NavLink } from "react-router-dom";


const Navbar = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const userState = useSelector((state) => state.user);
  const user = userState?.user ?? null;

  const [cartCount, setCartCount] = useState(0);

  // CHECK ADMIN
  const isAdmin =
    user?.role?.toLowerCase() === "admin" || user?.isAdmin === true;

  // FETCH CART COUNT
  const fetchCartCount = async () => {
    try {
      const token = localStorage.getItem("accessToken");

      if (!token) {
        setCartCount(0);
        return;
      }

      const res = await axios.get(`${import.meta.env.VITE_API_URL}/cart`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const items = res.data.cart?.items || [];

      const totalQuantity = items.reduce(
        (total, item) => total + Number(item.quantity || 0),
        0,
      );

      setCartCount(totalQuantity);
    } catch (error) {
      console.error("Navbar cart count error:", error);
      setCartCount(0);
    }
  };

  // LOAD CART AND LISTEN FOR UPDATES
  useEffect(() => {
    if (user) {
      fetchCartCount();
    } else {
      setCartCount(0);
    }

    const handleCartUpdate = () => {
      fetchCartCount();
    };

    window.addEventListener("cartUpdated", handleCartUpdate);

    return () => {
      window.removeEventListener("cartUpdated", handleCartUpdate);
    };
  }, [user]);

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
              Authorization: `Bearer ${token}`,
            },
          },
        );
      }
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      localStorage.removeItem("accessToken");

      dispatch(setUser(null));
      setCartCount(0);

      navigate("/login");
    }
  };

  return (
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
              className="flex items-center gap-1.5 text-green-600 hover:text-pink-600 font-medium transition"
            >
              <Home size={18} className="hidden sm:block" />
              <span>Home</span>
            </Link>

            {/* PRODUCTS */}
            <Link
              to="/products"
              className="flex items-center gap-1.5 text-gray-800 hover:text-pink-600 font-medium transition"
            >
              <Package size={18} className="hidden sm:block" />
              <span>Products</span>
            </Link>

            {/* My Orders - Only for normal users */}
            {user && user.role !== "admin" && (
              <NavLink to="/my-orders">My Orders</NavLink>
            )}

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
  );
};

export default Navbar;
