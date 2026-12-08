
import React from 'react';
import productLogo from "../assets/product.png";
import { useNavigate } from "react-router-dom";


const Hero = () => {

  const navigate = useNavigate();
  return (
    
    <section className="w-full min-h-137.5 bg-linear-to-r from-blue-600 via-indigo-600 to-purple-600 flex items-center px-[9%] py-16">

      <div className="w-full max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-12">

        {/* Left Content */}
        <div className="w-full md:w-1/2 text-white">

          <h1 className="text-4xl md:text-6xl font-bold leading-tight mb-6">
            Latest Electronics at
            <br />
            Best Prices
          </h1>

          <p className="text-lg md:text-xl text-blue-100 leading-relaxed mb-8 max-w-xl">
            Discover cutting-edge technology with unbeatable deals on
            smartphones, laptops and more.
          </p>

          {/* Buttons */}
          <div className="flex flex-wrap gap-5">

            <button onClick={() => navigate("/products")} className="bg-white text-blue-700 px-7 py-3 rounded-lg font-semibold text-lg hover:bg-gray-100 transition shadow-md">
              Shop Now
            </button>

            <button onClick={() => navigate("/offers")}  className="border-2 border-white/60 text-white px-7 py-3 rounded-lg font-semibold text-lg hover:bg-white hover:text-blue-700 transition">
              View Deals
            </button>

          </div>
        </div>

        {/* Right Image */}
        <div className="w-full md:w-1/2 flex justify-center items-center">

          <div className="w-full max-w-137.5 h-95 bg-white/10 rounded-2xl flex items-center justify-center backdrop-blur-sm shadow-xl p-6">

            <img
              src={productLogo}
              alt="Latest Smartphones"
              className="w-full h-full object-contain hover:scale-105 transition duration-500"
            />

          </div>

        </div>

      </div>
    </section>
  );
};

export default Hero;
