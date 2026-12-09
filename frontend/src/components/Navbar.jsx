import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import {
  ShoppingCart,
  LogOut,
  Home,
  Package,
  LayoutDashboard,
  ClipboardList,
} from "lucide-react";

import { setUser } from "@/redux/userSlice";
import ecartLogo from "../assets/ecart.png";

const Navbar = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // REDUX USER
  const user = useSelector((state) => state.user?.user ?? null);

  const [cartCount, setCartCount] = useState(0);

  // USER ROLE
  const role = String(user?.role || "user").toLowerCase();

  const isAdmin = role === "admin";
  const isNormalUser = Boolean(user) && !isAdmin;
  // NAVLINK STYLE
  const navStyle = ({ isActive }) =>
    `flex items-center gap-1.5 font-medium transition whitespace-nowrap ${
      isActive ? "text-green-600" : "text-gray-800 hover:text-pink-600"
    }`;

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
    <nav className="w-full bg-white border-b border-gray-100 shadow-sm bg-linear-to-r from-blue-100 via-indigo-100 to-purple-100">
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
          <div className="flex items-center gap-3 sm:gap-6 overflow-x-auto">
            {/* HOME */}
            <NavLink to="/" className={navStyle}>
              <Home size={18} className="hidden sm:block" />
              <span>Home</span>
            </NavLink>

            {/* PRODUCTS */}
            <NavLink to="/products" className={navStyle}>
              <Package size={18} className="hidden sm:block" />
              <span>Products</span>
            </NavLink>

            {/* MY ORDERS - NORMAL USER */}
            {isNormalUser && (
              <NavLink
                to="/my-orders"
                className={({ isActive }) =>
                  `font-medium whitespace-nowrap transition ${
                    isActive
                      ? "text-green-600"
                      : "text-gray-800 hover:text-pink-600"
                  }`
                }
              >
                <span>My Orders</span>
              </NavLink>
            )}

            {/* ADMIN DASHBOARD */}
            {isAdmin && (
              <NavLink to="/admin" className={navStyle}>
                <LayoutDashboard size={18} className="hidden sm:block" />
                <span>Dashboard</span>
              </NavLink>
            )}

            {/* CART */}
            <NavLink
              to="/cart"
              className={`relative ${navStyle({ isActive: false })}`}
            >
              <ShoppingCart size={22} />

              <span className="hidden sm:inline">Cart</span>

              {cartCount > 0 && (
                <span className="absolute -top-2 -right-3 bg-pink-600 text-white text-[10px] font-bold min-w-5 h-5 px-1 rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </NavLink>

            {/* USER + LOGOUT */}
            {user ? (
              <div className="flex items-center gap-2 sm:gap-4">
                <span className="hidden sm:block font-medium text-gray-700 whitespace-nowrap">
                  Hello, {user.firstName || "User"}
                </span>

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
              <Link
                to="/login"
                className="border border-pink-600 text-pink-600 px-4 py-2 rounded-full hover:bg-pink-600 hover:text-white transition whitespace-nowrap"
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
