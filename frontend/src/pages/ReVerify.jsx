
import { useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";

import {
  Mail,
  Loader2,
  ArrowLeft,
  CheckCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const API = import.meta.env.VITE_API_URL?.replace(/\/+$/, "");

const ReVerify = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [email, setEmail] = useState(
    location.state?.email || ""
  );

  const [loading, setLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  const handleChange = (e) => {
    setEmail(e.target.value);
    setEmailSent(false);
  };

  const submitHandler = async (e) => {
    e.preventDefault();

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      toast.error("Please enter your email address");
      return;
    }

    if (!API) {
      toast.error("API URL is not configured");
      return;
    }

    try {
      setLoading(true);
      setEmailSent(false);

      const response = await axios.post(
        `${API}/user/reverify`,
        {
          email: normalizedEmail,
        },
        {
          withCredentials: true,
        }
      );

      if (response.data.success) {
        setEmailSent(true);

        toast.success(
          response.data.message ||
          "Verification email sent successfully!"
        );
      } else {
        toast.error(
          response.data.message ||
          "Unable to send verification email"
        );
      }
    } catch (error) {
      console.error(
        "Reverify Error:",
        error.response?.data || error
      );

      toast.error(
        error.response?.data?.message ||
        "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-pink-100 via-purple-100 to-blue-100 px-4 py-8">

      <Card className="w-full max-w-md shadow-xl rounded-2xl border-0">

        <CardHeader className="text-center space-y-3">

          <div className="flex justify-center">
            {emailSent ? (
              <CheckCircle className="h-16 w-16 text-green-500" />
            ) : (
              <Mail className="h-16 w-16 text-pink-600" />
            )}
          </div>

          <CardTitle className="text-2xl font-bold">
            {emailSent
              ? "Verification Email Sent!"
              : "Resend Verification Email"}
          </CardTitle>

          <CardDescription>
            {emailSent
              ? "Please check your inbox and click the verification link."
              : "Enter your registered email address to receive a new verification link."}
          </CardDescription>

        </CardHeader>

        <CardContent>

          <form
            onSubmit={submitHandler}
            className="flex flex-col gap-5"
          >

            <div className="grid gap-2">

              <Label htmlFor="email">
                Email Address
              </Label>

              <Input
                id="email"
                name="email"
                type="email"
                placeholder="john@example.com"
                value={email}
                onChange={handleChange}
                autoComplete="email"
                required
              />

            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Sending Email...
                </>
              ) : (
                <>
                  <Mail className="h-4 w-4 mr-2" />
                  Resend Verification Email
                </>
              )}
            </Button>

          </form>

          {emailSent && (
            <div className="mt-5 p-4 rounded-lg bg-green-50 border border-green-200 text-green-700 text-sm text-center">
              A new verification link has been sent to:

              <p className="font-semibold mt-1 break-all">
                {email.trim().toLowerCase()}
              </p>

              <p className="mt-2">
                Please check your spam folder if you cannot find the email.
              </p>
            </div>
          )}

        </CardContent>

        <CardFooter className="flex flex-col gap-3">

          <Button
            variant="outline"
            onClick={() => navigate("/login")}
            className="w-full"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Login
          </Button>

          <p className="text-sm text-gray-600">
            Don't have an account?{" "}
            <Link
              to="/signup"
              className="text-pink-600 hover:underline font-medium"
            >
              Signup
            </Link>
          </p>

        </CardFooter>

      </Card>

    </div>
  );
};

export default ReVerify;
