
import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";

import {
  CheckCircle,
  XCircle,
  Loader2,
  LogIn,
  Mail,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const API = import.meta.env.VITE_API_URL;

const VerifyEmail = () => {
  const { token } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState(false);
  const [message, setMessage] = useState(
    "Verifying your email..."
  );

  const hasVerified = useRef(false);
  const redirectTimer = useRef(null);

  useEffect(() => {
    let isMounted = true;

    const verifyUser = async () => {
      try {
        if (!token) {
          throw new Error("Verification token is missing.");
        }

        if (!API) {
          throw new Error("API URL is not configured.");
        }

        const response = await axios.get(
          `${API}/user/verify/${encodeURIComponent(token)}`
        );

        if (!isMounted) return;

        if (response.data?.success) {
          setSuccess(true);

          const successMessage =
            response.data.message ||
            "Email verified successfully!";

          setMessage(successMessage);

          toast.success(successMessage);

          // Automatically redirect to login after 3 seconds
          redirectTimer.current = setTimeout(() => {
            if (isMounted) {
              navigate("/login", { replace: true });
            }
          }, 3000);
        } else {
          setSuccess(false);

          setMessage(
            response.data?.message ||
              "Email verification failed."
          );
        }
      } catch (error) {
        if (!isMounted) return;

        console.error(
          "Email Verification Error:",
          error.response?.data || error
        );

        const errorMessage =
          error.response?.data?.message ||
          error.message ||
          "Email verification failed. Please try again.";

        setSuccess(false);
        setMessage(errorMessage);

        toast.error(errorMessage);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    // Prevent duplicate API requests in React StrictMode
    if (!hasVerified.current) {
      hasVerified.current = true;
      verifyUser();
    }

    return () => {
      isMounted = false;

      if (redirectTimer.current) {
        clearTimeout(redirectTimer.current);
      }
    };
  }, [token, navigate]);

  const handleLogin = () => {
    navigate("/login", { replace: true });
  };

  const handleReverify = () => {
    navigate("/reverify", {
      replace: true,
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-100 via-purple-100 to-blue-100 px-4 py-8">

      <Card className="w-full max-w-md shadow-xl rounded-2xl border-0">

        <CardHeader className="text-center space-y-3">

          <div className="flex justify-center">
            {loading ? (
              <Loader2 className="h-16 w-16 text-blue-600 animate-spin" />
            ) : success ? (
              <CheckCircle className="h-16 w-16 text-green-500" />
            ) : (
              <XCircle className="h-16 w-16 text-red-500" />
            )}
          </div>

          <CardTitle className="text-2xl font-bold">
            {loading
              ? "Verifying Your Email"
              : success
                ? "Email Verified!"
                : "Verification Failed"}
          </CardTitle>

          <CardDescription>
            {loading
              ? "Please wait while we verify your ECART account."
              : success
                ? "Your email address has been successfully verified."
                : "We could not verify your email address."}
          </CardDescription>

        </CardHeader>

        <CardContent className="text-center space-y-5">

          <p className="text-sm text-gray-600 break-words">
            {message}
          </p>

          {loading && (
            <p className="text-xs text-gray-400">
              Please do not close this page.
            </p>
          )}

          {!loading && success && (
            <>
              <div className="bg-green-50 text-green-700 p-3 rounded-lg text-sm">
                You can now login to your ECART account.
                Redirecting to login in 3 seconds...
              </div>

              <Button
                onClick={handleLogin}
                className="w-full"
              >
                <LogIn className="h-4 w-4 mr-2" />
                Go to Login
              </Button>
            </>
          )}

          {!loading && !success && (
            <div className="space-y-3">

              <Button
                onClick={handleReverify}
                className="w-full"
              >
                <Mail className="h-4 w-4 mr-2" />
                Resend Verification Email
              </Button>

              <Button
                variant="outline"
                onClick={handleLogin}
                className="w-full"
              >
                <LogIn className="h-4 w-4 mr-2" />
                Back to Login
              </Button>

            </div>
          )}

        </CardContent>

      </Card>

    </div>
  );
};

export default VerifyEmail;
