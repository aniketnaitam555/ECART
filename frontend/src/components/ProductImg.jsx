
import React, { useState, useEffect } from "react";

import Zoom from "react-medium-image-zoom";
import "react-medium-image-zoom/dist/styles.css";

const ProductImg = ({ images = [] }) => {
  const [mainImg, setMainImg] = useState(
    images?.[0]?.url || ""
  );

  // Update image when product changes
  useEffect(() => {
    setMainImg(images?.[0]?.url || "");
  }, [images]);

  // Handle empty images
  if (!images || images.length === 0) {
    return (
      <div className="
        w-full
        aspect-square
        max-h-112.5
        flex items-center justify-center
        bg-gray-50
        border border-gray-200
        rounded-xl
      ">
        <p className="text-gray-400 text-sm">
          No product image available
        </p>
      </div>
    );
  }

  return (
    <div className="
      w-full
      min-w-0
      grid
      grid-cols-[56px_minmax(0,1fr)]
      sm:grid-cols-[72px_minmax(0,1fr)]
      gap-2 sm:gap-3
      items-start
    ">

      {/* THUMBNAIL IMAGES */}

      <div className="
        flex flex-col
        gap-2 sm:gap-3
        w-full
        min-w-0
      ">

        {images.map((img, index) => (

          <button
            key={
              img.public_id ||
              img._id ||
              `${img.url}-${index}`
            }
            type="button"
            onClick={() => setMainImg(img.url)}
            aria-label={`View product image ${index + 1}`}
            aria-pressed={mainImg === img.url}
            className={`
              w-full
              aspect-square
              rounded-md
              overflow-hidden
              border-2
              transition
              ${
                mainImg === img.url
                  ? "border-green-600"
                  : "border-gray-200 hover:border-green-400"
              }
            `}
          >

            <img
              src={img.url}
              alt={`Product thumbnail ${index + 1}`}
              loading="lazy"
              className="
                w-full
                h-full
                object-contain
                p-1
              "
            />

          </button>

        ))}

      </div>

      {/* MAIN PRODUCT IMAGE */}

      <div className="
        w-full
        min-w-0
        aspect-square
        max-h-130
        border border-gray-200
        rounded-xl
        overflow-hidden
        bg-white
        flex items-center justify-center
      ">

        <Zoom>
          <img
            src={mainImg}
            alt="Main product"
            className="
              w-full
              h-full
              max-h-130
              object-contain
              p-2 sm:p-4
              cursor-zoom-in
            "
          />
        </Zoom>

      </div>

    </div>
  );
};

export default ProductImg;
