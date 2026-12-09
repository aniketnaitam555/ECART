import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";

const API = import.meta.env.VITE_API_URL;

const VerifyEmail = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifyUser = async () => {
      try {
        const response = await axios.get(
          `${API}/user/verify/${encodeURIComponent(token)}`
        );

        toast.success(response.data.message);

        setTimeout(() => {
          navigate("/login");
        }, 2000);

      } catch (error) {
        toast.error(
          error.response?.data?.message || "Email verification failed"
        );
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      verifyUser();
    } else {
      setLoading(false);
      toast.error("Verification token is missing");
    }
  }, [token, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        {loading ? (
          <p>Verifying your email...</p>
        ) : (
          <p>Verification process completed. Please check the message above.</p>
        )}
      </div>
    </div>
  );
};

export default VerifyEmail;