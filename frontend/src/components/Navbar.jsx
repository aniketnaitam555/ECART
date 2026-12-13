import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import {
  ShoppingCart,
  LogOut,
  Home,
  Package,
  LayoutDashboard,
  Menu,
  X,
  ClipboardList,
  User,
} from "lucide-react";

import { setUser } from "@/redux/userSlice";
import ecartLogo from "../assets/ecart.png";

const Navbar = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const user = useSelector((state) => state.user?.user ?? null);

  const [cartCount, setCartCount] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  const API = import.meta.env.VITE_API_URL;

  // USER ROLE
  const role = String(user?.role || "user").toLowerCase();

  const isAdmin = role === "admin";
  const isNormalUser = Boolean(user) && !isAdmin;

  // CLOSE MOBILE MENU
  const closeMenu = () => setMenuOpen(false);

  // NAVIGATION STYLE
  const navStyle = ({ isActive }) =>
    `flex items-center gap-2 whitespace-nowrap
  text-base lg:text-[16px] xl:text-[17px]
  font-semibold transition-colors duration-200 ${
    isActive ? "text-blue-600" : "text-gray-700 hover:text-blue-600"
  }`;

  // FETCH CART COUNT
  const fetchCartCount = useCallback(async () => {
    try {
      const token = localStorage.getItem("accessToken");

      if (!token || !user) {
        setCartCount(0);
        return;
      }

      const res = await axios.get(`${API}/cart`, {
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
  }, [API, user]);

  // CART UPDATES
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
  }, [user, fetchCartCount]);

  // LOGOUT
  const handleLogout = async () => {
    try {
      const token = localStorage.getItem("accessToken");

      if (token) {
        await axios.post(
          `${API}/user/logout`,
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
      closeMenu();

      navigate("/login");
    }
  };

  // NAVIGATION LINKS
  const navLinks = [
    {
      name: "Home",
      path: "/",
      icon: Home,
    },
    {
      name: "Products",
      path: "/products",
      icon: Package,
    },
    ...(isNormalUser
      ? [
          {
            name: "My Orders",
            path: "/my-orders",
            icon: ClipboardList,
          },
        ]
      : []),
    ...(isAdmin
      ? [
          {
            name: "Dashboard",
            path: "/admin",
            icon: LayoutDashboard,
          },
        ]
      : []),
  ];

  return (
    <nav
      className="sticky top-0 z-50 w-full
      border-b border-gray-200 shadow-sm
      bg-linear-to-r from-blue-100 via-indigo-100 to-purple-100"
    >
      <div
        className="max-w-[1600px] mx-auto
        px-3 sm:px-5 lg:px-8"
      >
        {/* MAIN NAVBAR */}
        <div
          className="flex items-center justify-between
          min-h-16 sm:min-h-18 gap-5"
        >
          {/* LOGO */}
          <Link
            to="/"
            onClick={closeMenu}
            className="flex items-center shrink-0"
          >
            <img
              src={ecartLogo}
              alt="ECART Logo"
              className="h-9 sm:h-11 lg:h-12
                w-auto object-contain"
            />
          </Link>

          {/* DESKTOP NAVIGATION */}
          <div
            className="hidden lg:flex items-center
            gap-4 xl:gap-8 ml-auto mr-8"
          >
            {navLinks.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/"}
                  className={navStyle}
                >
                  <Icon size={18} />
                  <span>{item.name}</span>
                </NavLink>
              );
            })}
          </div>

          {/* RIGHT SIDE */}
          <div className="flex items-center gap-5 shrink-0">
            {/* CART */}
            <NavLink
              to="/cart"
              onClick={closeMenu}
              aria-label={`Shopping cart, ${cartCount} items`}
              className={({ isActive }) =>
                `relative flex items-center gap-2 transition ${
                  isActive
                    ? "text-blue-600"
                    : "text-gray-800 hover:text-blue-600"
                }`
              }
            >
              <ShoppingCart size={23} />

              <span className="hidden xl:inline text-base font-semibold">
                Cart
              </span>

              {cartCount > 0 && (
                <span
                  className="absolute -top-2 -right-2
                  min-w-5 h-5 px-1 rounded-full
                  bg-pink-600 text-white text-[10px]
                  font-bold flex items-center justify-center"
                >
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </NavLink>

            {/* DESKTOP USER */}
            {user ? (
              <div className="hidden lg:flex items-center gap-3">
                <span
                  className="text-base font-semibold
                  text-gray-700 whitespace-nowrap"
                >
                  Hello, {user.firstName || "User"}
                </span>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center gap-2
                    border border-pink-600 text-pink-600
                    px-3 xl:px-4 py-2 rounded-full
                    hover:bg-pink-600 hover:text-white
                    transition"
                >
                  <LogOut size={16} />
                  Logout
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="hidden lg:block border
                  border-pink-600 text-pink-600
                  px-4 py-2 rounded-full
                  hover:bg-pink-600 hover:text-white
                  transition whitespace-nowrap"
              >
                Login
              </Link>
            )}

            {/* MOBILE / TABLET MENU BUTTON */}
            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              className="lg:hidden p-2 rounded-lg
                hover:bg-white/70 transition"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X size={25} /> : <Menu size={25} />}
            </button>
          </div>
        </div>

        {/* MOBILE / TABLET MENU */}
        {menuOpen && (
          <div
            className="lg:hidden border-t
            border-gray-200 py-3"
          >
            {/* USER INFORMATION */}
            {user && (
              <div
                className="flex items-center gap-3
                px-3 py-3 mb-2 rounded-xl bg-white/60"
              >
                <div
                  className="w-10 h-10 rounded-full
                  bg-blue-100 flex items-center justify-center"
                >
                  <User className="text-blue-600" size={21} />
                </div>

                <div>
                  <p className="text-xs text-gray-500">Welcome back</p>

                  <p className="font-semibold text-gray-800">
                    {user.firstName || "User"}
                  </p>

                  <p className="text-xs text-gray-500">
                    {isAdmin ? "Administrator" : "Customer"}
                  </p>
                </div>
              </div>
            )}

            {/* MOBILE LINKS */}
            <div className="flex flex-col gap-1">
              {navLinks.map((item) => {
                const Icon = item.icon;

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === "/"}
                    onClick={closeMenu}
                    className={({ isActive }) =>
                      `flex items-center gap-3
                      px-4 py-3 rounded-lg font-medium
                      transition ${
                        isActive
                          ? "bg-blue-100 text-blue-700"
                          : "text-gray-700 hover:bg-white/70"
                      }`
                    }
                  >
                    <Icon size={20} />
                    {item.name}
                  </NavLink>
                );
              })}

              {/* CART LINK */}
              <NavLink
                to="/cart"
                onClick={closeMenu}
                className={({ isActive }) =>
                  `flex items-center justify-between
                  px-4 py-3 rounded-lg font-medium ${
                    isActive
                      ? "bg-blue-100 text-blue-700"
                      : "text-gray-700 hover:bg-white/70"
                  }`
                }
              >
                <span className="flex items-center gap-3">
                  <ShoppingCart size={20} />
                  Shopping Cart
                </span>

                <span className="text-sm font-semibold">{cartCount} items</span>
              </NavLink>

              {/* LOGIN / LOGOUT */}
              {user ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center gap-2
                  border border-pink-600 text-pink-600
                  px-4 py-2 rounded-full
                  text-base font-semibold
                  hover:bg-pink-600 hover:text-white
                  transition"
                >
                  <LogOut size={17} />
                  Logout
                </button>
              ) : (
                <Link
                  to="/login"
                  onClick={closeMenu}
                  className="flex items-center gap-3
                    px-4 py-3 mt-2 rounded-lg
                    bg-pink-600 text-white font-semibold
                    hover:bg-pink-700 transition"
                >
                  <User size={20} />
                  Login / Sign Up
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
