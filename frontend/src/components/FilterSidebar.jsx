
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

  priceRange = { min: 0, max: null },
  onPriceChange,

  maxPrice = 100000,

  onReset,
  onClose,
}) => {
  const safeMaxPrice = Number(maxPrice) || 0;

  return (
    <aside
      className="
        w-full min-w-0
        bg-white
        border border-gray-200
        rounded-xl sm:rounded-2xl
        p-3 sm:p-4 lg:p-5
        shadow-sm
      "
    >

      {/* ================= HEADER ================= */}

      <div className="flex items-center justify-between gap-2 pb-4 border-b border-gray-100">

        <div className="flex items-center gap-2 min-w-0">

          <SlidersHorizontal
            size={20}
            className="text-green-600 shrink-0"
          />

          <h2 className="text-base sm:text-lg font-bold text-gray-900">
            Filters
          </h2>

        </div>

        <div className="flex items-center gap-2 sm:gap-3">

          <button
            type="button"
            onClick={onReset}
            className="
              flex items-center gap-1
              text-xs sm:text-sm
              text-green-600
              font-semibold
              hover:text-green-800
              transition
            "
          >
            <RotateCcw size={14} />
            Clear
          </button>

          {/* MOBILE CLOSE */}

          <button
            type="button"
            onClick={onClose}
            className="
              lg:hidden
              p-1.5
              rounded-lg
              text-gray-500
              hover:bg-red-50
              hover:text-red-500
              transition
            "
            aria-label="Close filters"
          >
            <X size={21} />
          </button>

        </div>
      </div>

      {/* ================= CATEGORY FILTER ================= */}

      <div className="py-4 sm:py-5 border-b border-gray-100">

        <div className="flex items-center gap-2 mb-4">

          <Layers
            size={18}
            className="text-green-600 shrink-0"
          />

          <h3 className="text-sm sm:text-base font-semibold text-gray-800">
            Categories
          </h3>

        </div>

        <div className="space-y-3 max-h-64 overflow-y-auto pr-1">

          {[
            "All",
            ...categories.filter((item) => item !== "All"),
          ].map((category) => (

            <label
              key={category}
              className="
                flex items-start gap-3
                cursor-pointer
                group
                min-w-0
              "
            >

              <input
                type="radio"
                name="category"
                checked={selectedCategory === category}
                onChange={() => onCategoryChange(category)}
                className="
                  w-4 h-4 mt-0.5
                  accent-green-600
                  cursor-pointer
                  shrink-0
                "
              />

              <span
                className={`
                  text-xs sm:text-sm
                  wrap-break-words
                  transition-colors
                  ${
                    selectedCategory === category
                      ? "text-green-700 font-semibold"
                      : "text-gray-600 group-hover:text-green-600"
                  }
                `}
              >
                {category}
              </span>

            </label>

          ))}

          {categories.length === 0 && (
            <p className="text-xs text-gray-400">
              No categories available
            </p>
          )}

        </div>
      </div>

      {/* ================= BRAND FILTER ================= */}

      <div className="py-4 sm:py-5 border-b border-gray-100">

        <div className="flex items-center gap-2 mb-4">

          <Tag
            size={18}
            className="text-green-600 shrink-0"
          />

          <h3 className="text-sm sm:text-base font-semibold text-gray-800">
            Brands
          </h3>

        </div>

        <div
          className="
            space-y-3
            max-h-48 sm:max-h-56
            overflow-y-auto
            pr-1
          "
        >

          {brands.length > 0 ? (

            brands.map((brand) => (

              <label
                key={brand}
                className="
                  flex items-start gap-3
                  cursor-pointer
                  group
                  min-w-0
                "
              >

                <input
                  type="checkbox"
                  checked={selectedBrands.includes(brand)}
                  onChange={() => onBrandToggle(brand)}
                  className="
                    w-4 h-4 mt-0.5
                    accent-green-600
                    cursor-pointer
                    shrink-0
                  "
                />

                <span
                  className="
                    text-xs sm:text-sm
                    text-gray-600
                    wrap-break-words
                    group-hover:text-green-600
                    transition-colors
                  "
                >
                  {brand}
                </span>

              </label>

            ))

          ) : (

            <p className="text-xs sm:text-sm text-gray-400">
              No brands available
            </p>

          )}

        </div>
      </div>

      {/* ================= PRICE FILTER ================= */}

      <div className="py-4 sm:py-5">

        <div className="flex items-center gap-2 mb-4">

          <IndianRupee
            size={18}
            className="text-green-600 shrink-0"
          />

          <h3 className="text-sm sm:text-base font-semibold text-gray-800">
            Price Range
          </h3>

        </div>

        {/* PRICE INPUTS */}

        <div className="grid grid-cols-2 gap-2 sm:gap-3">

          {/* MINIMUM */}

          <div className="min-w-0">

            <label className="text-[10px] sm:text-xs text-gray-500 mb-2 block">
              Minimum (₹)
            </label>

            <input
              type="number"
              min="0"
              value={priceRange.min ?? 0}
              onChange={(e) =>
                onPriceChange("min", e.target.value)
              }
              className="
                w-full min-w-0
                border border-gray-200
                rounded-lg
                px-2 sm:px-3
                py-2
                text-xs sm:text-sm
                outline-none
                focus:ring-2 focus:ring-green-500
                focus:border-green-500
              "
              placeholder="0"
            />

          </div>

          {/* MAXIMUM */}

          <div className="min-w-0">

            <label className="text-[10px] sm:text-xs text-gray-500 mb-2 block">
              Maximum (₹)
            </label>

            <input
              type="number"
              min="0"
              value={priceRange.max ?? ""}
              onChange={(e) =>
                onPriceChange("max", e.target.value)
              }
              className="
                w-full min-w-0
                border border-gray-200
                rounded-lg
                px-2 sm:px-3
                py-2
                text-xs sm:text-sm
                outline-none
                focus:ring-2 focus:ring-green-500
                focus:border-green-500
              "
              placeholder={String(safeMaxPrice)}
            />

          </div>

        </div>

        <p className="text-[10px] sm:text-xs text-gray-400 mt-3   wrap-break-words">
          Highest product price: ₹
          {safeMaxPrice.toLocaleString("en-IN")}
        </p>

      </div>

      {/* ================= RESET BUTTON ================= */}

      <button
        type="button"
        onClick={onReset}
        className="
          w-full
          flex items-center justify-center gap-2
          border border-green-600
          text-green-600
          py-2.5 sm:py-3
          rounded-xl
          text-xs sm:text-sm
          font-semibold
          hover:bg-green-600
          hover:text-white
          active:scale-95
          transition-all
        "
      >
        <RotateCcw size={15} />
        Reset All Filters
      </button>

    </aside>
  );
};

export default FilterSidebar;
