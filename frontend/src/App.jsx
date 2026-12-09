import React from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";

import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import ReVerify from "./pages/ReVerify";
import VerifyEmail from "./pages/VerifyEmail";
import Profile from "./pages/Profile";
import Products from "./pages/Products";
import Cart from "./pages/Cart";

import ProtectedRoute from "./components/ui/ProtectedRoute";
import SingleProduct from "./pages/SingleProduct";
import AdminSidebar from "./components/AdminSidebar";
import AdminDashboard from "./pages/AdminDashboard";
import AddProduct from "./pages/admin/AddProduct";
import AdminProduct from "./pages/admin/AdminProduct";
import AdminOrders from "./pages/admin/AdminOrders";
import AdminSales from "./pages/admin/AdminSales";
import AdminUsers from "./pages/admin/AdminUsers";
import ShowUserOrders from "./pages/admin/ShowUserOrders";
import UserInfo from "./pages/admin/UserInfo";
import ManageProducts from "./pages/admin/ManageProducts";
import AdminLayout from "./layouts/AdminLayout";
import ManageOrders from "./pages/admin/ManageOrders";
import ManageSales from "./pages/admin/ManageSales";
import ManageUsers from "./pages/admin/ManageUsers";
import Checkout from "./pages/Checkout";
import OrderSuccess from "./pages/OrderSuccess";
import AboutUs from "./pages/AboutUs";
import ContactUs from "./pages/ContactUs";
import { Toaster } from "sonner";
import SpecialOffers from "./pages/SepcialOffers";
import MyOrders from "./pages/MyOrders";
const router = createBrowserRouter([
  // CUSTOMER HOME
  {
    path: "/",
    element: (
      <>
        <Navbar />
        <Home />
      </>
    ),
  },

  // AUTHENTICATION
  {
    path: "/signup",
    element: <Signup />,
  },
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/reverify",
    element: <ReVerify />,
  },
  {
    path: "/verify/:token",
    element: <VerifyEmail />,
  },

  // USER PROFILE
  {
    path: "/profile/:userId",
    element: (
      <ProtectedRoute>
        <Profile />
      </ProtectedRoute>
    ),
  },

  // CUSTOMER PRODUCTS
  {
    path: "/products",
    element: <Products />,
  },
  {
    path: "/products/:id",
    element: (
      <>
        <Navbar />
        <SingleProduct />
      </>
    ),
  },

  // CUSTOMER CART
  {
    path: "/cart",
    element: (
      <ProtectedRoute>
        <Navbar />
        <Cart />
      </ProtectedRoute>
    ),
  },

  // =================================
  // ADMIN ROUTES WITH SHARED SIDEBAR
  // =================================

  {
    path: "/admin",
    element: (
      <ProtectedRoute adminOnly={true}>
        <Navbar />
        <AdminLayout />
      </ProtectedRoute>
    ),

    children: [
      // ADMIN DASHBOARD
      {
        index: true,
        element: <AdminDashboard />,
      },

      // Keep old dashboard URL working
      {
        path: "dashboard",
        element:<AdminDashboard /> ,
      },
      // MANAGE PRODUCTS
      {
        path: "/admin/manage-products",
        element: (
          <>
            <AdminSidebar />
            <ManageProducts />
          </>
        ),
      },

      // ADD PRODUCT
      {
        path: "/admin/add-product",
        element: (
          <>
            <AdminSidebar />
            <AddProduct />
          </>
        ),
      },

      // MANAGE ORDERS
      {
        path: "/admin/manage-orders",
        element: <ManageOrders />,
      },

      // MANAGE SALES
      {
        path: "/admin/sales",
        element:<ManageSales />
      },

      // MANAGE USERS
      {
        path: "/admin/manage-users",
        element: <ManageUsers />,
      },
      {
        path: "users/orders/:userId",
        element: <ShowUserOrders />,
      },
      {
        path: "users/:id",
        element: <UserInfo />,
      },
    ],
  },
  //checkout
  {
        path: "/checkout",
        element: (
          <>
            <Checkout />
            
          </>
        ),
  },
  {
      path: "/order-success",
      element: (
          <>
            <OrderSuccess />
            
          </>
        ),
      },
      //Home Routes
      {
        path:"/about",
        element:<><AboutUs/></>
      },
      {
        path:"/contact",
        element:<><ContactUs/></>
      },
      {
        path:"/offers",
        element:<><SpecialOffers/></>
      },
      //My order
      {
        path:"/my-orders",
        element:<><MyOrders /> </>
      },
]);

const App = () => {
  return <RouterProvider router={router} />;
};

export default App;
