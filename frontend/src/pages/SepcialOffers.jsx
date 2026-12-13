
import React from "react";
import { useNavigate } from "react-router-dom";
import {
  Tag,
  ShoppingBag,
  Zap,
  Gift,
  ArrowRight,
  Percent,
} from "lucide-react";

const SpecialOffers = () => {
  const navigate = useNavigate();

  const offers = [
    {
      title: "Electronics Deals",
      discount: "UP TO 40% OFF",
      description: "Discover amazing deals on electronics and gadgets.",
      code: "TECH40",
      color: "from-blue-600 to-indigo-700",
      icon: Zap,
    },
    {
      title: "Fashion Sale",
      discount: "UP TO 50% OFF",
      description: "Upgrade your style with exciting fashion offers.",
      code: "STYLE50",
      color: "from-pink-500 to-rose-600",
      icon: ShoppingBag,
    },
    {
      title: "Special Shopping",
      discount: "UP TO 30% OFF",
      description: "Explore more products at attractive prices.",
      code: "ECART30",
      color: "from-purple-600 to-violet-700",
      icon: Gift,
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Hero */}
      <section className="bg-gradient-to-r from-pink-600 via-purple-600 to-indigo-700 py-20 px-6 text-white text-center">

        <div className="max-w-4xl mx-auto">

          <div className="flex justify-center mb-5">
            <Percent size={55} />
          </div>

          <h1 className="text-4xl md:text-6xl font-extrabold mb-5">
            Special Offers
          </h1>

          <p className="text-lg text-pink-100">
            Amazing deals and exciting shopping offers await you at ECART!
          </p>

          <button
            onClick={() => navigate("/products")}
            className="mt-8 bg-white text-purple-700 px-8 py-3 rounded-lg font-bold hover:bg-yellow-300 transition"
          >
            Explore Deals
          </button>

        </div>
      </section>

      {/* Offer Cards */}
      <section className="max-w-7xl mx-auto px-6 py-20">

        <div className="text-center mb-14">
          <h2 className="text-3xl font-bold text-gray-900">
            Exclusive Deals For You
          </h2>

          <p className="text-gray-500 mt-3">
            Explore our featured promotional offers.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">

          {offers.map((offer, index) => {
            const Icon = offer.icon;

            return (
              <div
                key={index}
                className={`bg-gradient-to-br ${offer.color} rounded-3xl p-8 text-white shadow-lg hover:-translate-y-2 transition`}
              >

                <div className="flex justify-between items-center mb-8">
                  <Icon size={42} />
                  <Tag size={32} />
                </div>

                <h3 className="text-2xl font-bold mb-3">
                  {offer.title}
                </h3>

                <h2 className="text-3xl font-extrabold mb-4">
                  {offer.discount}
                </h2>

                <p className="text-white/80 mb-7">
                  {offer.description}
                </p>

                <div className="bg-white/20 border border-white/30 rounded-xl p-4 mb-6">
                  <p className="text-sm text-white/80">
                    Promotional Code
                  </p>

                  <p className="text-xl font-bold tracking-widest">
                    {offer.code}
                  </p>
                </div>

                <button
                  onClick={() => navigate("/products")}
                  className="w-full bg-white text-gray-900 py-3 rounded-xl font-bold flex justify-center items-center gap-2 hover:bg-yellow-300 transition"
                >
                  Shop Now
                  <ArrowRight size={18} />
                </button>

              </div>
            );
          })}

        </div>

      </section>

      {/* Bottom Banner */}
      <section className="bg-gray-900 text-white py-16 px-6 text-center">

        <h2 className="text-3xl font-bold mb-4">
          Don't Miss Out on Great Deals!
        </h2>

        <p className="text-gray-400 mb-8">
          Explore ECART and find your next favourite product.
        </p>

        <button
          onClick={() => navigate("/products")}
          className="bg-pink-600 px-8 py-3 rounded-lg font-bold hover:bg-pink-700 transition"
        >
          Start Shopping
        </button>

      </section>

    </div>
  );
};

export default SpecialOffers;
