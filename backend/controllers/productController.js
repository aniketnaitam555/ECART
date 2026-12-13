import Product from "../models/productModel.js";
import cloudinary from "../config/cloudinary.js";

// ADD PRODUCT
export const addProduct = async (req, res) => {
  try {
    const { productName, productDesc, productPrice, category, brand } =
      req.body;
    // Get uploaded images
    const files = req.files;

    // Validate fields
    if (
      !productName?.trim() ||
      !productDesc?.trim() ||
      productPrice === undefined ||
      !category?.trim() ||
      !brand?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "All product fields are required",
      });
    }

    const price = Number(productPrice);

    if (!Number.isFinite(price) || price < 0) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid product price",
      });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please upload at least one product image",
      });
      const uploadedImages = await Promise.all(
        req.files.map(async (file) => {
          const base64 = file.buffer.toString("base64");

          const dataUri = `data:${file.mimetype};base64,${base64}`;

          const result = await cloudinary.uploader.upload(dataUri, {
            folder: "ecart_products",
            resource_type: "image",
          });

          return {
            public_id: result.public_id,
            url: result.secure_url,
          };
        }),
      );
    }

    // Upload multiple images to Cloudinary
    const uploadedImages = await Promise.all(
      req.files.map(async (file) => {
        const base64 = file.buffer.toString("base64");

        const dataUri = `data:${file.mimetype};base64,${base64}`;

        const result = await cloudinary.uploader.upload(dataUri, {
          folder: "ecart_products",
          resource_type: "image",
        });

        return {
          public_id: result.public_id,
          url: result.secure_url,
        };
      }),
    );

    // Save product to MongoDB
    const product = await Product.create({
      productName: productName.trim(),
      productDesc: productDesc.trim(),
      productPrice: price,
      category: category.trim(),
      brand: brand.trim(),
      productImg: uploadedImages,
    });

    return res.status(201).json({
      success: true,
      message: "Product added successfully",
      product,
    });
  } catch (error) {
    console.error("Add Product Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to add product",
    });
  }
};
// get all product
export const getAllProduct = async (req, res) => {
  try {
    const products = await Product.find().sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      products,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE PRODUCT
export const deleteProduct = async (req, res) => {
  try {
    const { productId } = req.params;

    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    // Delete images from Cloudinary
    if (product.productImg?.length > 0) {
      await Promise.allSettled(
        product.productImg.map((image) => {
          if (image.public_id) {
            return cloudinary.uploader.destroy(image.public_id);
          }
        }),
      );
    }

    await Product.findByIdAndDelete(productId);

    return res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    console.error("Delete Product Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE PRODUCT
export const updateProduct = async (req, res) => {
  try {
    const { productId } = req.params;

    const { productName, productDesc, productPrice, category, brand } =
      req.body;

    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    if (productName !== undefined) product.productName = productName;

    if (productDesc !== undefined) product.productDesc = productDesc;

    if (productPrice !== undefined) {
      const price = Number(productPrice);

      if (!Number.isFinite(price) || price < 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid product price",
        });
      }

      product.productPrice = price;
    }

    if (category !== undefined) product.category = category;

    if (brand !== undefined) product.brand = brand;

    await product.save();

    return res.status(200).json({
      success: true,
      message: "Product updated successfully",
      product,
    });
  } catch (error) {
    console.error("Update Product Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET SINGLE PRODUCT
export const getProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product fetched successfully",
      product,
    });
  } catch (error) {
    console.error("Get Product Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch product",
      error: error.message,
    });
  }
};
