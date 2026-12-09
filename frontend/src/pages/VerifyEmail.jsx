
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";

const API = import.meta.env.VITE_API_URL;

const VerifyEmail = () => {
  const { token } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("Verifying your email...");

  useEffect(() => {
    let isMounted = true;

    const verifyUser = async () => {
      try {
        if (!token) {
          throw new Error("Verification token is missing");
        }

        const response = await axios.get(
          `${API}/user/verify/${encodeURIComponent(token)}`
        );

        if (!isMounted) return;

        const successMessage =
          response.data.message || "Email verified successfully!";

        setMessage(successMessage);
        toast.success(successMessage);

        setTimeout(() => {
          navigate("/login", { replace: true });
        }, 2000);

      } catch (error) {
        if (!isMounted) return;

        const errorMessage =
          error.response?.data?.message ||
          error.message ||
          "Email verification failed";

        setMessage(errorMessage);
        toast.error(errorMessage);

      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    verifyUser();

    return () => {
      isMounted = false;
    };
  }, [token, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <div className="bg-white shadow-lg rounded-xl p-8 text-center max-w-md w-full">

        {loading ? (
          <>
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent mx-auto mb-5"></div>

            <h2 className="text-xl font-semibold">
              Verifying Your Email
            </h2>

            <p className="text-gray-500 mt-2">
              Please wait while we verify your account...
            </p>
          </>
        ) : (
          <>
            <h2 className="text-xl font-semibold mb-3">
              Email Verification
            </h2>

            <p className="text-gray-600">
              {message}
            </p>

            <button
              onClick={() => navigate("/login")}
              className="mt-6 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
            >
              Go to Login
            </button>
          </>
        )}

      </div>
    </div>
  );
};

export default VerifyEmail;
