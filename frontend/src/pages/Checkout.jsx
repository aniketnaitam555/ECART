
import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  MapPin,
  Phone,
  User,
  Wallet,
  Banknote,
  Loader2,
} from "lucide-react";

const API = `${import.meta.env.VITE_API_URL}/payment`;

const Checkout = () => {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("RAZORPAY");

  const [shippingAddress, setShippingAddress] = useState({
    fullName: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
  });

  const token = localStorage.getItem("accessToken");

  const handleChange = (e) => {
    setShippingAddress({
      ...shippingAddress,
      [e.target.name]: e.target.value,
    });
  };

  // Load Razorpay Checkout SDK

  const loadRazorpay = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }

      const script = document.createElement("script");

      script.src = "https://checkout.razorpay.com/v1/checkout.js";

      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);

      document.body.appendChild(script);
    });
  };

  // =====================================
  // RAZORPAY PAYMENT
  // =====================================

  const handleRazorpayPayment = async () => {
    try {
      setLoading(true);

      const loaded = await loadRazorpay();

      if (!loaded) {
        toast.error("Unable to load Razorpay");
        return;
      }

      // Create Razorpay order from backend

      const response = await axios.post(
        `${API}/create-razorpay-order`,
        { shippingAddress },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = response.data;

      const options = {
        key: data.key,
        amount: data.amount,
        currency: data.currency,
        name: "ECART",
        description: "ECART Shopping Payment",
        order_id: data.razorpayOrderId,

        prefill: {
          name: shippingAddress.fullName,
          contact: shippingAddress.phone,
        },

        theme: {
          color: "#4f46e5",
        },

        handler: async function (paymentResponse) {
          try {
            const verifyResponse = await axios.post(
              `${API}/verify-razorpay-payment`,
              paymentResponse,
              {
                headers: {
                  Authorization: `Bearer ${token}`,
                },
              }
            );

            if (verifyResponse.data.success) {
              toast.success("Payment successful!");

              navigate("/my-orders");
            }
          } catch (error) {
            console.error(
              "Payment verification error:",
              error.response?.data || error
            );

            toast.error(
              error.response?.data?.message ||
              "Payment verification failed. Contact support if money was deducted."
            );
          }
        },

        modal: {
          ondismiss: function () {
            toast.info("Payment window closed. You can retry.");
          },
        },
      };

      const razorpayInstance = new window.Razorpay(options);

      razorpayInstance.on("payment.failed", function (response) {
        console.log("Payment failed:", response.error);
        toast.error("Payment failed. Please try again.");
      });

      razorpayInstance.open();

    } catch (error) {
      console.log("Razorpay Error:", error);

      toast.error(
        error.response?.data?.message ||
        "Unable to start payment"
      );

    } finally {
      setLoading(false);
    }
  };

  // =====================================
  // CASH ON DELIVERY
  // =====================================

  const handleCOD = async () => {
    try {
      setLoading(true);

      const response = await axios.post(
        `${API}/cod`,
        { shippingAddress },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data.success) {
        toast.success("COD order placed successfully!");

        navigate("/my-orders");
      }

    } catch (error) {
      console.log("COD Error:", error);

      toast.error(
        error.response?.data?.message ||
        "Unable to place order"
      );

    } finally {
      setLoading(false);
    }
  };

  // =====================================
  // PLACE ORDER
  // =====================================

  const handlePlaceOrder = (e) => {
    e.preventDefault();

    if (!token) {
      toast.error("Please login first");
      navigate("/login");
      return;
    }

    if (
      !shippingAddress.fullName ||
      !shippingAddress.phone ||
      !shippingAddress.address ||
      !shippingAddress.city ||
      !shippingAddress.state ||
      !shippingAddress.pincode
    ) {
      toast.error("Please fill all shipping details");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(shippingAddress.phone)) {
      toast.error("Enter a valid 10-digit mobile number");
      return;
    }

    if (!/^\d{6}$/.test(shippingAddress.pincode)) {
      toast.error("Enter a valid 6-digit pincode");
      return;
    }

    if (paymentMethod === "RAZORPAY") {
      handleRazorpayPayment();
    } else {
      handleCOD();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">

      <div className="max-w-3xl mx-auto">

        <h1 className="text-3xl font-bold text-gray-800 mb-2">
          Checkout
        </h1>

        <p className="text-gray-500 mb-8">
          Complete your shipping and payment details.
        </p>

        <form
          onSubmit={handlePlaceOrder}
          className="bg-white p-6 md:p-8 rounded-2xl shadow-lg space-y-6"
        >

          {/* SHIPPING DETAILS */}

          <div>
            <h2 className="text-xl font-semibold mb-5">
              Shipping Address
            </h2>

            <div className="grid md:grid-cols-2 gap-4">

              <div>
                <label className="text-sm font-medium">
                  Full Name
                </label>

                <div className="relative mt-2">
                  <User className="absolute left-3 top-3 text-gray-400" size={18}/>

                  <input
                    type="text"
                    name="fullName"
                    value={shippingAddress.fullName}
                    onChange={handleChange}
                    placeholder="Enter full name"
                    className="w-full border rounded-lg p-3 pl-10 outline-none focus:ring-2 focus:ring-indigo-500"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium">
                  Phone Number
                </label>

                <div className="relative mt-2">
                  <Phone className="absolute left-3 top-3 text-gray-400" size={18}/>

                  <input
                    type="tel"
                    name="phone"
                    value={shippingAddress.phone}
                    onChange={handleChange}
                    placeholder="10 digit mobile number"
                    className="w-full border rounded-lg p-3 pl-10 outline-none focus:ring-2 focus:ring-indigo-500"
                    required
                  />
                </div>
              </div>

              <div className="md:col-span-2">
                <label className="text-sm font-medium">
                  Address
                </label>

                <div className="relative mt-2">
                  <MapPin className="absolute left-3 top-3 text-gray-400" size={18}/>

                  <input
                    type="text"
                    name="address"
                    value={shippingAddress.address}
                    onChange={handleChange}
                    placeholder="House no, street, area"
                    className="w-full border rounded-lg p-3 pl-10 outline-none focus:ring-2 focus:ring-indigo-500"
                    required
                  />
                </div>
              </div>

              {["city", "state", "pincode"].map((field) => (
                <div key={field}>
                  <label className="text-sm font-medium capitalize">
                    {field}
                  </label>

                  <input
                    type="text"
                    name={field}
                    value={shippingAddress[field]}
                    onChange={handleChange}
                    placeholder={`Enter ${field}`}
                    className="w-full border rounded-lg p-3 mt-2 outline-none focus:ring-2 focus:ring-indigo-500"
                    required
                  />
                </div>
              ))}

            </div>
          </div>

          {/* PAYMENT METHOD */}

          <div>
            <h2 className="text-xl font-semibold mb-4">
              Select Payment Method
            </h2>

            <div className="grid md:grid-cols-2 gap-4">

              {/* RAZORPAY */}

              <button
                type="button"
                onClick={() => setPaymentMethod("RAZORPAY")}
                className={`border-2 rounded-xl p-5 text-left transition ${
                  paymentMethod === "RAZORPAY"
                    ? "border-indigo-600 bg-indigo-50"
                    : "border-gray-200 hover:border-indigo-300"
                }`}
              >
                <Wallet className="text-indigo-600 mb-3" size={28}/>

                <h3 className="font-bold text-gray-800">
                  Online Payment
                </h3>

                <p className="text-sm text-gray-500 mt-1">
                  UPI, Cards, Net Banking
                </p>

                <p className="text-xs text-indigo-600 font-semibold mt-3">
                  Powered by Razorpay
                </p>
              </button>

              {/* COD */}

              <button
                type="button"
                onClick={() => setPaymentMethod("COD")}
                className={`border-2 rounded-xl p-5 text-left transition ${
                  paymentMethod === "COD"
                    ? "border-indigo-600 bg-indigo-50"
                    : "border-gray-200 hover:border-indigo-300"
                }`}
              >
                <Banknote className="text-green-600 mb-3" size={28}/>

                <h3 className="font-bold text-gray-800">
                  Cash on Delivery
                </h3>

                <p className="text-sm text-gray-500 mt-1">
                  Pay when your order arrives
                </p>
              </button>

            </div>
          </div>

          {/* PLACE ORDER BUTTON */}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" size={20}/>
                Processing...
              </>
            ) : paymentMethod === "RAZORPAY" ? (
              "Pay Securely with Razorpay"
            ) : (
              "Place COD Order"
            )}
          </button>

        </form>
      </div>
    </div>
  );
};

export default Checkout;
