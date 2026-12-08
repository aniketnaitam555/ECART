import React from "react";

import {
  SlidersHorizontal,
  RotateCcw,
  X,
  Tag,
  IndianRupee,
  Layers,
} from "lucide-react";

const FilterSidebar = ({
  categories = [],
  brands = [],

  selectedCategory,
  onCategoryChange,

  selectedBrands = [],
  onBrandToggle,

  priceRange,
  onPriceChange,

  maxPrice = 100000,

  onReset,
  onClose,
}) => {

  return (
    <aside className="w-full bg-white border border-gray-200 rounded-2xl p-5 shadow-sm h-fit">

      {/* Header */}
      <div className="flex justify-between items-center pb-5 border-b border-gray-100">

        <div className="flex items-center gap-2">
          <SlidersHorizontal
            size={21}
            className="text-green-600"
          />

          <h2 className="text-lg font-bold text-gray-900">
            Filters
          </h2>
        </div>

        <div className="flex items-center gap-3">

          <button
            onClick={onReset}
            className="flex items-center gap-1 text-sm text-green-600 font-semibold hover:text-green-800"
          >
            <RotateCcw size={15} />
            Clear
          </button>

          {/* Mobile Close Button */}
          <button
            onClick={onClose}
            className="lg:hidden text-gray-500 hover:text-red-500"
            aria-label="Close filters"
          >
            <X size={22} />
          </button>

        </div>
      </div>

      {/* Category Filter */}
      <div className="py-6 border-b border-gray-100">

        <div className="flex items-center gap-2 mb-5">
          <Layers size={18} className="text-green-600" />

          <h3 className="font-semibold text-gray-800">
            Categories
          </h3>
        </div>

        <div className="space-y-3">

          {[
            "All",
            ...categories.filter((item) => item !== "All"),
          ].map((category) => (

            <label
              key={category}
              className="flex items-center gap-3 cursor-pointer group"
            >
              <input
                type="radio"
                name="category"
                checked={selectedCategory === category}
                onChange={() => onCategoryChange(category)}
                className="w-4 h-4 accent-green-600 cursor-pointer"
              />

              <span
                className={`text-sm transition ${
                  selectedCategory === category
                    ? "text-green-700 font-semibold"
                    : "text-gray-600 group-hover:text-green-600"
                }`}
              >
                {category}
              </span>
            </label>

          ))}

        </div>
      </div>

      {/* Brand Filter */}
      <div className="py-6 border-b border-gray-100">

        <div className="flex items-center gap-2 mb-5">
          <Tag size={18} className="text-green-600" />

          <h3 className="font-semibold text-gray-800">
            Brands
          </h3>
        </div>

        <div className="space-y-3 max-h-48 overflow-y-auto">

          {brands.length > 0 ? (
            brands.map((brand) => (

              <label
                key={brand}
                className="flex items-center gap-3 cursor-pointer group"
              >
                <input
                  type="checkbox"
                  checked={selectedBrands.includes(brand)}
                  onChange={() => onBrandToggle(brand)}
                  className="w-4 h-4 accent-green-600 cursor-pointer"
                />

                <span className="text-sm text-gray-600 group-hover:text-green-600">
                  {brand}
                </span>
              </label>

            ))
          ) : (
            <p className="text-sm text-gray-400">
              No brands available
            </p>
          )}

        </div>
      </div>

      {/* Price Filter */}
      <div className="py-6">

        <div className="flex items-center gap-2 mb-5">
          <IndianRupee size={18} className="text-green-600" />

          <h3 className="font-semibold text-gray-800">
            Price Range
          </h3>
        </div>

        {/* Minimum and Maximum */}
        <div className="grid grid-cols-2 gap-3">

          {/* Minimum Price */}
          <div>
            <label className="text-xs text-gray-500 mb-2 block">
              Minimum (₹)
            </label>

            <input
              type="number"
              min="0"
              value={priceRange.min}
              onChange={(e) =>
                onPriceChange("min", e.target.value)
              }
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-green-500"
              placeholder="0"
            />
          </div>

          {/* Maximum Price */}
          <div>
            <label className="text-xs text-gray-500 mb-2 block">
              Maximum (₹)
            </label>

            <input
              type="number"
              min="0"
              value={priceRange.max ?? maxPrice}
              onChange={(e) =>
                onPriceChange("max", e.target.value)
              }
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-green-500"
              placeholder="Maximum"
            />
          </div>

        </div>

        <p className="text-xs text-gray-400 mt-3">
          Highest product price: ₹
          {maxPrice.toLocaleString("en-IN")}
        </p>

      </div>

      {/* Clear Filters Button */}
      <button
        onClick={onReset}
        className="w-full border border-green-600 text-green-600 py-3 rounded-xl font-semibold hover:bg-green-600 hover:text-white transition"
      >
        Reset All Filters
      </button>

    </aside>
  );
};

export default FilterSidebar;