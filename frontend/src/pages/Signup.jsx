
import { toast } from "sonner";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";

import { Button } from "@/components/ui/button";

import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { Eye, EyeOff, Loader2 } from "lucide-react";

import API from "@/lib/axios";

const Signup = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
  });

  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const submitHandler = async (e) => {
    e.preventDefault();

    const payload = {
      ...formData,
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim(),
      email: formData.email.trim().toLowerCase(),
    };

    if (
      !payload.firstName ||
      !payload.lastName ||
      !payload.email ||
      !payload.password.trim()
    ) {
      toast.error("Please fill in all fields.");
      return;
    }

    try {
      setLoading(true);

      const res = await API.post("/user/register", payload);

      if (res.data.success) {
        if (res.data.emailSent === true) {
          toast.success(
            "Account created! Please check your email and verify your account."
          );
        } else {
          toast.warning(
            "Account created, but verification email was not sent. Please resend verification email."
          );
        }

        navigate("/login", {
          replace: true,
          state: {
            email: payload.email,
            needsVerification: true,
            emailSent: res.data.emailSent,
          },
        });

      } else {
        toast.error(res.data.message || "Signup failed");
      }

    } catch (error) {
      console.error(
        "Signup Error:",
        error.response?.data || error
      );

      toast.error(
        error.response?.data?.message ||
        "Unable to register. Please try again."
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-pink-200 px-4 py-6">

      <Card className="w-full max-w-md bg-white border border-black rounded-3xl shadow-none">

        <form onSubmit={submitHandler}>

          <CardHeader className="space-y-2 px-6 pt-6">
            <CardTitle className="text-xl sm:text-2xl font-semibold text-black">
              Create your account
            </CardTitle>

            <CardDescription className="text-sm text-gray-700">
              Enter the details below to create your account.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4 px-6">

            {/* First Name and Last Name */}
            <div className="grid grid-cols-2 gap-3">

              <div className="grid gap-2">
                <Label htmlFor="firstName" className="text-black">
                  First Name
                </Label>

                <Input
                  id="firstName"
                  name="firstName"
                  type="text"
                  placeholder="John"
                  value={formData.firstName}
                  onChange={handleChange}
                  required
                  className="h-11 bg-white border-gray-300"
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="lastName" className="text-black">
                  Last Name
                </Label>

                <Input
                  id="lastName"
                  name="lastName"
                  type="text"
                  placeholder="Doe"
                  value={formData.lastName}
                  onChange={handleChange}
                  required
                  className="h-11 bg-white border-gray-300"
                />
              </div>

            </div>

            {/* Email */}
            <div className="grid gap-2">
              <Label htmlFor="email" className="text-black">
                Email
              </Label>

              <Input
                id="email"
                name="email"
                type="email"
                placeholder="john@example.com"
                value={formData.email}
                onChange={handleChange}
                required
                className="h-11 bg-white border-gray-300"
              />
            </div>

            {/* Password */}
            <div className="grid gap-2">
              <Label htmlFor="password" className="text-black">
                Password
              </Label>

              <div className="relative">
                <Input
                  id="password"
                  name="password"
                  placeholder="Create a password"
                  value={formData.password}
                  onChange={handleChange}
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  className="h-11 bg-white border-gray-300 pr-12"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-600"
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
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

          </CardContent>

          <CardFooter className="flex flex-col gap-4 px-6 pb-6">

            <Button
              type="submit"
              className="w-full h-11 bg-black text-white hover:bg-gray-800 rounded-lg"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Please wait...
                </>
              ) : (
                "Signup"
              )}
            </Button>

            <p className="text-gray-700 text-sm text-center">
              Already have an account?{" "}
              <Link
                to="/login"
                className="hover:underline text-pink-600 font-medium"
              >
                Login
              </Link>
            </p>

          </CardFooter>

        </form>
      </Card>
    </div>
  );
};

export default Signup;
