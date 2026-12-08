import React, { useEffect, useRef, useState } from "react";
import ecartLogo from "../assets/ecart.png";
import userLogo from "../assets/default.png";

import { ShoppingCart, Upload, User, LogOut } from "lucide-react";

import axios from "axios";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

// Change this import path according to your project
import { setUser } from "@/redux/userSlice";

const Profile = () => {
  const { user } = useSelector((store) => store.user);
  const { userId } = useParams();
  const dispatch = useDispatch();

  const fileInputRef = useRef(null);

  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");

  const [profileForm, setProfileForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phoneNo: "",
    address: "",
    city: "",
    zipCode: "",
  });

  // Populate form from Redux user
  useEffect(() => {
    if (user) {
      setProfileForm({
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        email: user.email || "",
        phoneNo: user.phoneNo || "",
        address: user.address || "",
        city: user.city || "",
        zipCode: user.zipCode || "",
      });

      setPreview(user.profilePic || "");
    }
  }, [user]);

  // Preview selected image
  useEffect(() => {
    if (!file) return;

    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  // Handle form input
  const handleChange = (e) => {
    const { name, value } = e.target;

    setProfileForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle profile image
  const handleFileChange = (e) => {
    const selectedFile = e.target.files?.[0];

    if (!selectedFile) return;

    if (!selectedFile.type.startsWith("image/")) {
      toast.error("Please select a valid image");
      return;
    }

    setFile(selectedFile);
  };

  // Submit profile
  const handleSubmit = async (e) => {
    e.preventDefault();

    const accessToken = localStorage.getItem("accessToken");

    if (!accessToken) {
      toast.error("Please login again");
      return;
    }

    try {
      const formData = new FormData();

      formData.append("firstName", profileForm.firstName);
      formData.append("lastName", profileForm.lastName);
      formData.append("email", profileForm.email);
      formData.append("phoneNo", profileForm.phoneNo);
      formData.append("address", profileForm.address);
      formData.append("city", profileForm.city);
      formData.append("zipCode", profileForm.zipCode);

      if (file) {
        formData.append("file", file);
      }
      console.log("userId from URL:", userId);
      console.log("User ID from Redux:", user?._id);
      console.log(
        "Access token exists:",
        !!localStorage.getItem("accessToken"),
      );
      const res = await axios.put(
        `${import.meta.env.VITE_API_URL}/user/update/${userId}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        },
      );

      if (res.data.success) {
        toast.success(res.data.message || "Profile updated successfully");

        // Update Redux user
        dispatch(setUser(res.data.user));

        // Reset selected file
        setFile(null);
      }
    } catch (error) {
      console.error(error);

      toast.error(error.response?.data?.message || "Failed to update profile");
    }
  };

  return (
    <div className="min-h-screen bg-[#f1f4f5]">
      {/* Navbar */}
      <nav className="w-full bg-white shadow-sm px-6 md:px-16 py-4 flex items-center justify-between">
        <div className="flex items-center justify-start w-55 h-20 overflow-hidden">
          <img
            src={ecartLogo}
            alt="Ecart Logo"
            className="w-full h-full object-contain object-left"
          />
        </div>

        <div className="flex items-center gap-5 md:gap-8">
          <a href="/" className="font-semibold hover:text-pink-600">
            Home
          </a>

          <a href="/products" className="font-semibold hover:text-pink-600">
            Products
          </a>

          <span className="hidden sm:block font-semibold">
            Hello, {user?.firstName || "User"}
          </span>

          <div className="relative">
            <ShoppingCart size={28} />

            <span className="absolute -top-3 -right-3 bg-pink-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs">
              0
            </span>
          </div>

          <Button className="bg-pink-600 hover:bg-pink-700 rounded-lg">
            <LogOut size={17} />
            Logout
          </Button>
        </div>
      </nav>

      {/* Profile Section */}
      <div className="max-w-5xl mx-auto px-5 py-8">
        {/* Tabs */}
        <div className="flex justify-center mb-5">
          <Tabs defaultValue="profile">
            <TabsList className="bg-white">
              <TabsTrigger value="profile">Profile</TabsTrigger>

              <TabsTrigger value="orders">Orders</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        <h2 className="text-3xl font-bold text-center mb-8">Update Profile</h2>

        {/* Profile Layout */}
        <div className="flex flex-col md:flex-row justify-center items-start gap-10">
          {/* Profile Image */}
          <div className="flex flex-col items-center pt-2">
            <Avatar className="w-36 h-36 border-4 border-pink-600 shadow-md">
              <AvatarImage src={preview || userLogo} className="object-cover" />

              <AvatarFallback>
                <User size={55} />
              </AvatarFallback>
            </Avatar>

            <input
              type="file"
              accept="image/*"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
            />

            <Button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-5 bg-pink-600 hover:bg-pink-700 rounded-lg"
            >
              <Upload size={17} />
              Change Picture
            </Button>
          </div>

          {/* Profile Form */}
          <Card className="w-full max-w-127.5 shadow-lg border-none rounded-xl">
            <CardContent className="p-6">
              <form onSubmit={handleSubmit} className="space-y-5">
                {/* First and Last Name */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <Label>First Name</Label>

                    <Input
                      name="firstName"
                      value={profileForm.firstName}
                      onChange={handleChange}
                      placeholder="First Name"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Last Name</Label>

                    <Input
                      name="lastName"
                      value={profileForm.lastName}
                      onChange={handleChange}
                      placeholder="Last Name"
                    />
                  </div>
                </div>

                {/* Email */}
                <div className="space-y-2">
                  <Label>Email</Label>

                  <Input
                    type="email"
                    name="email"
                    value={profileForm.email}
                    onChange={handleChange}
                  />
                </div>

                {/* Phone */}
                <div className="space-y-2">
                  <Label>Phone Number</Label>

                  <Input
                    type="tel"
                    name="phoneNo"
                    value={profileForm.phoneNo}
                    onChange={handleChange}
                    placeholder="Enter your Contact No"
                  />
                </div>

                {/* Address */}
                <div className="space-y-2">
                  <Label>Address</Label>

                  <Input
                    name="address"
                    value={profileForm.address}
                    onChange={handleChange}
                    placeholder="Enter your Address"
                  />
                </div>

                {/* City */}
                <div className="space-y-2">
                  <Label>City</Label>

                  <Input
                    name="city"
                    value={profileForm.city}
                    onChange={handleChange}
                    placeholder="Enter your City"
                  />
                </div>

                {/* Zip Code */}
                <div className="space-y-2">
                  <Label>Zip Code</Label>

                  <Input
                    name="zipCode"
                    value={profileForm.zipCode}
                    onChange={handleChange}
                    placeholder="Enter your Zip Code"
                  />
                </div>

                {/* Update Button */}
                <Button
                  type="submit"
                  className="w-full bg-pink-600 hover:bg-pink-700 py-5 rounded-lg"
                >
                  Update Profile
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Profile;
