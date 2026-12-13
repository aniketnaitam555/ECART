
import { useState } from "react";

import { Button } from "@/components/ui/button";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { Eye, EyeOff, Loader2 } from "lucide-react";

import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";

import API from "@/lib/axios";

import { useDispatch } from "react-redux";
import { setUser } from "@/redux/userSlice";

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const submitHandler = async (e) => {
    e.preventDefault();

    const email = formData.email.trim().toLowerCase();
    const password = formData.password;

    if (!email || !password.trim()) {
      toast.error("Please enter email and password");
      return;
    }

    try {
      setLoading(true);

      const response = await API.post("/user/login", {
        email,
        password,
      });

      const data = response.data;

      if (data.success) {
        // Save user information in Redux
        dispatch(setUser(data.user));

        // Save access token
        if (data.accessToken) {
          localStorage.setItem(
            "accessToken",
            data.accessToken
          );
        }

        toast.success(
          data.message || "Login successful!"
        );

        navigate("/");
      } else {
        toast.error(data.message || "Login failed");
      }

    } catch (error) {
      console.error(
        "Login Error:",
        error.response?.data || error
      );

      const status = error.response?.status;
      const data = error.response?.data;

      // Email verification required
      if (
        status === 403 &&
        data?.needsVerification
      ) {
        toast.error("Please verify your email first.");

        navigate("/reverify", {
          state: { email },
        });

        return;
      }

      if (status === 401) {
        toast.error(
          data?.message || "Invalid email or password"
        );
      } else if (status === 404) {
        toast.error(
          data?.message || "User not found"
        );
      } else if (status >= 500) {
        toast.error(
          "Server error. Please try again later."
        );
      } else {
        toast.error(
          data?.message ||
          "Unable to connect to server. Please try again."
        );
      }

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-pink-200 px-4 py-8">

      <Card className="w-full max-w-md bg-white border border-black rounded-3xl shadow-none">

        <CardHeader className="space-y-2 px-6 pt-6">
          <CardTitle className="text-xl sm:text-2xl font-semibold text-black">
            Login to your account
          </CardTitle>

          <CardDescription className="text-sm sm:text-base text-gray-700">
            Enter your email and password to login
          </CardDescription>
        </CardHeader>

        <CardContent className="px-6">
          <form
            onSubmit={submitHandler}
            className="flex flex-col gap-5"
          >

            {/* Email */}
            <div className="grid gap-2">
              <Label htmlFor="email" className="text-black text-base">
                Email
              </Label>

              <Input
                id="email"
                name="email"
                type="email"
                placeholder="john@example.com"
                value={formData.email}
                onChange={handleChange}
                autoComplete="email"
                required
                className="h-12 bg-white border-gray-300 text-black"
              />
            </div>

            {/* Password */}
            <div className="grid gap-2">
              <Label htmlFor="password" className="text-black text-base">
                Password
              </Label>

              <div className="relative">
                <Input
                  id="password"
                  name="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  className="h-12 bg-white border-gray-300 text-black pr-12"
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-3 text-gray-700"
                  aria-label={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            {/* Forgot Password */}
            <div className="flex justify-end">
              <Link
                to="/forgot-password"
                className="text-sm sm:text-base text-blue-600 hover:underline"
              >
                Forgot Password?
              </Link>
            </div>

            {/* Login Button */}
            <Button
              type="submit"
              disabled={loading}
              className="w-full h-12 bg-black text-white hover:bg-gray-800 rounded-lg"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Please wait...
                </>
              ) : (
                "Login"
              )}
            </Button>

          </form>
        </CardContent>

        <CardFooter className="flex justify-center pb-6 pt-3">
          <p className="text-gray-700 text-sm sm:text-base text-center">
            Don't have an account?{" "}
            <Link
              to="/signup"
              className="hover:underline text-pink-600 font-medium"
            >
              Signup
            </Link>
          </p>
        </CardFooter>

      </Card>
    </div>
  );
};

export default Login;
