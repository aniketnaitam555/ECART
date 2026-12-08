
import React from "react";
import {
  ShoppingBag,
  Users,
  ShieldCheck,
  Truck,
  Heart,
  Star,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const AboutUs = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: ShoppingBag,
      title: "Quality Products",
      description: "Discover carefully selected products at great prices.",
    },
    {
      icon: ShieldCheck,
      title: "Secure Shopping",
      description: "Your privacy and secure shopping experience matter to us.",
    },
    {
      icon: Truck,
      title: "Fast Delivery",
      description: "We aim to deliver your orders quickly and reliably.",
    },
    {
      icon: Heart,
      title: "Customer First",
      description: "Your satisfaction is at the heart of everything we do.",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-700 via-indigo-700 to-purple-700 text-white py-24 px-6">
        <div className="max-w-6xl mx-auto text-center">
          <h1 className="text-4xl md:text-6xl font-extrabold mb-6">
            About <span className="text-yellow-300">ECART</span>
          </h1>

          <p className="text-lg md:text-xl text-blue-100 max-w-3xl mx-auto">
            Your one-stop destination for quality products, amazing deals,
            and a convenient online shopping experience.
          </p>

          <button
            onClick={() => navigate("/products")}
            className="mt-8 bg-white text-blue-700 px-8 py-3 rounded-lg font-bold hover:bg-yellow-300 transition"
          >
            Explore Products
          </button>
        </div>
      </section>

      {/* About Content */}
      <section className="max-w-6xl mx-auto py-20 px-6">
        <div className="grid md:grid-cols-2 gap-12 items-center">

          <div>
            <p className="text-blue-600 font-bold uppercase tracking-widest mb-3">
              Who We Are
            </p>

            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
              Making Online Shopping Simple & Enjoyable
            </h2>

            <p className="text-gray-600 leading-8 mb-5">
              ECART is an online shopping platform designed to make
              discovering and purchasing products simple and convenient.
            </p>

            <p className="text-gray-600 leading-8">
              From everyday essentials to exciting new products,
              we aim to bring quality, value, and convenience
              together in one place.
            </p>
          </div>

          <div className="bg-gradient-to-br from-blue-100 to-purple-100 rounded-3xl p-12 text-center">
            <ShoppingBag size={100} className="mx-auto text-blue-700 mb-6" />

            <h3 className="text-3xl font-extrabold text-gray-900">
              Shop Smart
            </h3>

            <p className="text-gray-600 mt-3">
              Discover more. Shop better. Enjoy ECART.
            </p>
          </div>

        </div>
      </section>

      {/* Features */}
      <section className="bg-white py-20 px-6">
        <div className="max-w-6xl mx-auto">

          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-gray-900">
              Why Choose ECART?
            </h2>
            <p className="text-gray-500 mt-3">
              A shopping experience built around your needs.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((item, index) => {
              const Icon = item.icon;

              return (
                <div
                  key={index}
                  className="p-7 rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-2 transition"
                >
                  <div className="bg-blue-100 w-14 h-14 rounded-xl flex items-center justify-center mb-5">
                    <Icon className="text-blue-700" size={28} />
                  </div>

                  <h3 className="text-xl font-bold mb-3">
                    {item.title}
                  </h3>

                  <p className="text-gray-500 leading-7">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* CTA */}
      <section className="bg-gray-900 text-white py-16 px-6 text-center">
        <Star className="mx-auto text-yellow-400 mb-4" size={40} />

        <h2 className="text-3xl font-bold mb-4">
          Start Shopping with ECART
        </h2>

        <p className="text-gray-400 mb-8">
          Find your favourite products at amazing prices.
        </p>

        <button
          onClick={() => navigate("/products")}
          className="bg-blue-600 px-8 py-3 rounded-lg font-bold hover:bg-blue-700 transition"
        >
          Shop Now
        </button>
      </section>

    </div>
  );
};

export default AboutUs;
