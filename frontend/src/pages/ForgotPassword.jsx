
import { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  Mail,
  ShieldCheck,
  Lock,
  ArrowLeft,
  Eye,
  EyeOff,
} from "lucide-react";

const API = import.meta.env.VITE_API_URL;

const ForgotPassword = () => {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // STEP 1: Send OTP
  const handleSendOTP = async (e) => {
    e.preventDefault();

    if (!email.trim()) {
      return toast.error("Please enter your email");
    }

    try {
      setLoading(true);

      const res = await axios.post(
        `${API}/user/forgotpassword`,
        { email: email.trim().toLowerCase() }
      );

      toast.success(res.data.message);

      // Do not reveal whether an email exists.
      setStep(2);

    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to send OTP"
      );
    } finally {
      setLoading(false);
    }
  };

  // STEP 2: Verify OTP
  const handleVerifyOTP = async (e) => {
    e.preventDefault();

    if (!/^\d{6}$/.test(otp)) {
      return toast.error("Enter a valid 6-digit OTP");
    }

    try {
      setLoading(true);

      const res = await axios.post(
        `${API}/user/verifyotp/${encodeURIComponent(email)}`,
        { otp }
      );

      toast.success(res.data.message);
      setStep(3);

    } catch (error) {
      toast.error(
        error.response?.data?.message || "Invalid OTP"
      );
    } finally {
      setLoading(false);
    }
  };

  // STEP 3: Change password
  const handleChangePassword = async (e) => {
    e.preventDefault();

    if (newPassword.length < 8) {
      return toast.error(
        "Password must contain at least 8 characters"
      );
    }

    if (newPassword !== confirmPassword) {
      return toast.error("Passwords do not match");
    }

    try {
      setLoading(true);

      const res = await axios.post(
        `${API}/user/changepassword/${encodeURIComponent(email)}`,
        {
          otp,
          newPassword,
          confirmPassword,
        }
      );

      toast.success(res.data.message);

      navigate("/login");

    } catch (error) {
      toast.error(
        error.response?.data?.message || "Password reset failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center
      bg-gray-100 dark:bg-gray-950 px-4 py-8">

      <div className="w-full max-w-md bg-white dark:bg-gray-900
        rounded-2xl shadow-xl p-6 sm:p-8">

        {/* Logo / Heading */}
        <div className="text-center mb-7">

          <div className="mx-auto w-16 h-16 rounded-full
            bg-blue-100 dark:bg-blue-900/40 flex items-center
            justify-center mb-4">

            {step === 1 && (
              <Mail className="text-blue-600" size={30} />
            )}

            {step === 2 && (
              <ShieldCheck className="text-blue-600" size={30} />
            )}

            {step === 3 && (
              <Lock className="text-blue-600" size={30} />
            )}

          </div>

          <h1 className="text-2xl font-bold text-gray-900
            dark:text-white">
            {step === 1 && "Forgot Password?"}
            {step === 2 && "Verify OTP"}
            {step === 3 && "Reset Password"}
          </h1>

          <p className="text-sm text-gray-500 mt-2">
            {step === 1 && "Enter your registered email address."}
            {step === 2 && "Enter the 6-digit OTP sent to your email."}
            {step === 3 && "Create your new secure password."}
          </p>

        </div>

        {/* STEP 1 */}
        {step === 1 && (
          <form onSubmit={handleSendOTP} className="space-y-5">

            <div>
              <label className="block text-sm font-medium mb-2
                text-gray-700 dark:text-gray-300">
                Email Address
              </label>

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your registered email"
                required
                className="w-full rounded-lg border border-gray-300
                  dark:border-gray-700 bg-transparent px-4 py-3
                  outline-none focus:ring-2 focus:ring-blue-500
                  text-gray-900 dark:text-white"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700
                text-white font-semibold py-3 rounded-lg
                disabled:opacity-50 transition"
            >
              {loading ? "Sending OTP..." : "Send OTP"}
            </button>

          </form>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <form onSubmit={handleVerifyOTP} className="space-y-5">

            <div>
              <label className="block text-sm font-medium mb-2
                text-gray-700 dark:text-gray-300">
                Enter OTP
              </label>

              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={otp}
                onChange={(e) =>
                  setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                placeholder="000000"
                required
                className="w-full rounded-lg border border-gray-300
                  dark:border-gray-700 bg-transparent px-4 py-3
                  text-center tracking-[0.5em] text-xl outline-none
                  focus:ring-2 focus:ring-blue-500
                  text-gray-900 dark:text-white"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700
                text-white font-semibold py-3 rounded-lg
                disabled:opacity-50"
            >
              {loading ? "Verifying..." : "Verify OTP"}
            </button>

            <button
              type="button"
              onClick={() => setStep(1)}
              className="w-full text-sm text-blue-600 hover:underline"
            >
              Change Email Address
            </button>

          </form>
        )}

        {/* STEP 3 */}
        {step === 3 && (
          <form onSubmit={handleChangePassword} className="space-y-5">

            <div>
              <label className="block text-sm font-medium mb-2
                text-gray-700 dark:text-gray-300">
                New Password
              </label>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password"
                  required
                  minLength={8}
                  className="w-full rounded-lg border border-gray-300
                    dark:border-gray-700 bg-transparent px-4 py-3
                    pr-12 outline-none focus:ring-2 focus:ring-blue-500
                    text-gray-900 dark:text-white"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-3.5 text-gray-500"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2
                text-gray-700 dark:text-gray-300">
                Confirm Password
              </label>

              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
                required
                minLength={8}
                className="w-full rounded-lg border border-gray-300
                  dark:border-gray-700 bg-transparent px-4 py-3
                  outline-none focus:ring-2 focus:ring-blue-500
                  text-gray-900 dark:text-white"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-green-600 hover:bg-green-700
                text-white font-semibold py-3 rounded-lg
                disabled:opacity-50"
            >
              {loading ? "Updating Password..." : "Reset Password"}
            </button>

          </form>
        )}

        {/* Back to Login */}
        <div className="mt-7 text-center">

          <Link
            to="/login"
            className="inline-flex items-center gap-2 text-sm
              text-blue-600 hover:underline"
          >
            <ArrowLeft size={16} />
            Back to Login
          </Link>

        </div>

      </div>
    </div>
  );
};

export default ForgotPassword;
