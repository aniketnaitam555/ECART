import express from "express"
import {allUsers, changePassword,forgotPassword,getUserById,login, logout, register, reVerify,verifyEmail, updateUser, verify, verifyOTP} from "../controllers/userController.js"
import isAuthenticated  from "../middlewares/isAuthenticated.js"
import {singleUpload} from "../middlewares/multer.js"
import isAdmin from "../middlewares/isAdmin.js"

const router = express.Router()

router.post('/register',register)
router.post('/verify/:token',verify)
router.post('/reverify',reVerify)

router.post('/login',login)
router.post('/logout',isAuthenticated,logout) 

router.post('/forgotpassword',forgotPassword) 
router.post('/verifyotp/:email',verifyOTP) 
router.post('/changepassword/:email',changePassword)
 
router.get('/allusers',isAuthenticated,isAdmin,allUsers) 
router.get('/getuser/:userId',getUserById) 
router.put('/update/:id', isAuthenticated, singleUpload, updateUser)


export default router;  