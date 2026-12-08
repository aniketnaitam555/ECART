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
import axios from "axios";
import { useDispatch } from "react-redux";
import { setUser } from "@/redux/userSlice";

export const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const navigate = useNavigate();

  const dispatch = useDispatch()

  // Handle Input Changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  //// Login Submit Handler
  const submitHandler = async (e) => {
    e.preventDefault();

    setLoading(true);
    
    
    try {
      const res = await axios.post(
        `http://localhost:3000/api/v1/user/login`,
        formData,
        {
          headers: {
            "Content-Type": "application/json",
          },
        },
      );
      console.log(" Login Response:", res.data);

      if (res.data.success) {
         // Store user information in Redux
        dispatch(setUser(res.data.user));

        // Store access token
        localStorage.setItem(
          "accessToken",
          res.data.accessToken
        );

        toast.success(res.data.message || "Login successful");

        // Navigate to Home
        navigate("/");
      }
    } catch (error) {
      console.log("Error Status:", error.response?.status);
      console.log("Error Message:", error.response?.data);
  
      toast.error(error.response?.data?.message || "Login failed");
    }
    finally {
      setLoading(false);
    }
  };
 // Login Components JSX

    return (
      <div className="flex justify-center items-center min-h-screen bg-pink-200">
        <Card className="w-full max-w-sm">
          <CardHeader>
            <CardTitle>Create to your account</CardTitle>
            <CardDescription>
          Enter your email and password to login
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-3">
        
              <div className="grid-gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="john@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="grid gap-2">
                <div className="flex items-center">
                  <Label htmlFor="password">Password</Label>
                </div>
                <div className="relative">
                  <Input
                    id="password"
                    name="password"
                    placeholder="Enter a password"
                    value={formData.password}
                    onChange={handleChange}
                    type={showPassword ? "text" : "password"}
                    required
                  />

                  {showPassword ? (
                    <EyeOff
                      onClick={() => setShowPassword(false)}
                      className="w-5 h-5 text-gray-700 absolute right-5 bottom-2"
                    />
                  ) : (
                    <Eye
                      onClick={() => setShowPassword(true)}
                      className="w-5 h-5 text-gray-700 absolute right-5 bottom-2"
                    />
                  )}
                </div>
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex-col gap-2">
            <Button onClick={submitHandler} type="submit" className="w-full">
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2.5" />
                  Please wait
                </>
              ) : (
                "Login"
              )}
            </Button>

            <p className="text-gray-700 text-sm">
              Don't have an account?
              <Link
                to={"/signup"}
                className="hover:underline cursor-pointer text-pink-600"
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
