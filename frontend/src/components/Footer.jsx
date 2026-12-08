import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

const Footer = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [subscribing, setSubscribing] = useState(false);

  const handleSubscribe = async (e) => {
    e.preventDefault();

    if (!email.trim()) {
      return toast.error("Please enter your email address");
    }

    try {
      setSubscribing(true);

      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/newsletter/subscribe`,
        { email },
      );

      if (response.data.success) {
        toast.success(response.data.message || "Subscribed successfully!");
        setEmail("");
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Subscription failed. Please try again.",
      );
    } finally {
      setSubscribing(false);
    }
  };
  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div>
            <h2 className="text-3xl font-bold text-pink-500 mb-5">🛒 Ecart</h2>

            <p className="text-gray-400 leading-7 mb-6">
              Your one-stop destination for the latest electronics, fashion and
              lifestyle products at the best prices. Shop smart, shop easy with
              Ecart.
            </p>

            {/* Social Icons */}
            <div className="flex gap-4">
              <a
                href="#"
                className="bg-gray-800 p-3 rounded-full hover:bg-pink-600 transition"
              >
                f
              </a>

              <a
                href="#"
                className="bg-gray-800 p-3 rounded-full hover:bg-pink-600 transition"
              >
                ◎
              </a>

              <a
                href="#"
                className="bg-gray-800 p-3 rounded-full hover:bg-pink-600 transition"
              >
                𝕏
              </a>

              <a
                href="#"
                className="bg-gray-800 p-3 rounded-full hover:bg-pink-600 transition"
              >
                ▶
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-xl font-bold mb-6">Quick Links</h3>

            <ul className="space-y-4 text-gray-400">
              <li>
                <button
                  onClick={() => navigate("/")}
                  className="hover:text-pink-500"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate("/products")}
                  className="hover:text-pink-500"
                >
                  Products
                </button>
              </li>

              <li>
                <button
                  onClick={() => navigate("/about")}
                  className="hover:text-pink-500"
                >
                  About Us
                </button>
              </li>

              <li>
                <button
                  onClick={() => navigate("/contact")}
                  className="hover:text-pink-500"
                >
                  Contact Us
                </button>
              </li>

              <li>
                <button
                  onClick={() => navigate("/offers")}
                  className="hover:text-pink-500"
                >
                  Special Offers
                </button>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-xl font-bold mb-6">Categories</h3>

            <ul className="space-y-4 text-gray-400">
              <li>
                <button
                  onClick={() => navigate("/products")}
                  className="hover:text-pink-500"
                >
                  Smartphone
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate("/products")}
                  className="hover:text-pink-500"
                >
                  Laptops
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate("/products")}
                  className="hover:text-pink-500"
                >
                  Electronics
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate("/products")}
                  className="hover:text-pink-500"
                >
                  Fashion
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate("/products")}
                  className="hover:text-pink-500"
                >
                  Accessories
                </button>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-xl font-bold mb-6">Contact Us</h3>

            <ul className="space-y-5 text-gray-400">
              <li>✉ support@ecart.com</li>

              <li>☎ +91 98765 43210</li>

              <li>📍 India</li>
            </ul>

            {/* Newsletter */}
            <h4 className="font-semibold mt-7 mb-3">
              Subscribe to our newsletter
            </h4>

            <form onSubmit={handleSubscribe} className="flex">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email address"
                required
                className="w-full min-w-0 px-3 py-3 rounded-l-lg bg-gray-800 text-white outline-none focus:ring-2 focus:ring-pink-500"
              />

              <button
                type="submit"
                disabled={subscribing}
                className="bg-pink-600 hover:bg-pink-700 disabled:opacity-50 px-4 rounded-r-lg transition"
              >
                {subscribing ? "..." : "Subscribe"}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Bottom Footer */}
      <div className="border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-6 md:px-12 py-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-gray-400 text-sm text-center">
            © {new Date().getFullYear()} Ecart. All Rights Reserved.
          </p>

          <div className="flex gap-6 text-sm text-gray-400">
            <a href="#privacy" className="hover:text-pink-500">
              Privacy Policy
            </a>

            <a href="#terms" className="hover:text-pink-500">
              Terms & Conditions
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
