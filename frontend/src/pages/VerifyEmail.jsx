import axios from "axios";
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

const VerifyEmail = () => {
  const { token } = useParams();
  const [status, setStatus] = useState("Verifying.....");
  const navigate = useNavigate();

  const verifyEmail = async () => {
    try {
      const res = await axios.post(
      `${import.meta.env.VITE_API_URL}/user/verify`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      if (res.data.success) {
        setStatus("✅ Email Verified Successfully ");
        setTimeout(() => {
          navigate("/login"); //if user verified navigate page to login page
        }, 2000);
      }
    } catch (error) {
      console.log(error);
      setStatus("❌ Verification Failed. please try again");
    }
  };
  useEffect(() => {
    verifyEmail();
  }, [token]);
  return (
    <div className="relative w-full h-760px bg-pink-200 overflow-hidden">
      <div className="min-h-screen flex items-center justify-center">
        <div className="bg-white p-6 rounded-2xl shawod-md text-center w-90% max-w-md">
          <h2 className="text-xl font-semibold text-gray-800">{status}</h2>
        </div>
      </div>
    </div>
  );
};

export default VerifyEmail;
