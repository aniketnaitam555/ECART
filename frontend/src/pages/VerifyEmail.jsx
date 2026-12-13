
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";

const VerifyEmail = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState(false);

  const API = import.meta.env.VITE_API_URL;

  useEffect(() => {
    const verifyUser = async () => {
      try {
        const response = await axios.get(
          `${API}/user/verify/${token}`
        );

        if (response.data.success) {
          setSuccess(true);
          toast.success("Email verified successfully!");

          setTimeout(() => {
            navigate("/login", { replace: true });
          }, 2000);
        }
      } catch (error) {
        console.error(
          "VERIFY ERROR:",
          error.response?.data || error.message
        );

        toast.error(
          error.response?.data?.message ||
          "Email verification failed."
        );
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      verifyUser();
    }
  }, [token, API, navigate]);

  if (loading) {
    return <div className="text-center mt-20">
      Verifying your email...
    </div>;
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center">
      {success ? (
        <>
          <h2 className="text-2xl font-bold text-green-600">
            Email Verified Successfully!
          </h2>
          <p>Redirecting to Login...</p>
          <button onClick={() => navigate("/login")}>
            Login Now
          </button>
        </>
      ) : (
        <>
          <h2 className="text-xl font-bold">
            Verification Failed
          </h2>
          <button onClick={() => navigate("/reverify")}>
            Resend Verification Email
          </button>
        </>
      )}
    </div>
  );
};

export default VerifyEmail;
