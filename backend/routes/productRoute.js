import express from "express"
import { addProduct, deleteProduct, getAllProduct, getProduct, updateProduct } from "../controllers/productController.js";

//import { multipleUpload } from "../middlewares/multer.js";
import isAuthenticated from "../middlewares/isAuthenticated.js";
import isAdmin from "../middlewares/isAdmin.js";
import upload from "../middlewares/multer.js";

const router = express.Router()

router.post('/addproduct',isAuthenticated, isAdmin,  upload.array("productImg", 5), addProduct)
router.get('/getallproducts', getAllProduct)
router.delete("/delete/:productId", isAuthenticated, isAdmin, deleteProduct)
router.put("/update/:productId", isAuthenticated, isAdmin, updateProduct)
router.get("/getproduct/:id", getProduct);


export default router;  