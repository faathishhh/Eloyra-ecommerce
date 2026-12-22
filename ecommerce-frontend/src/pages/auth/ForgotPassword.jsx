import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Mail,
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  Loader2,
} from "lucide-react";
import AuthLayout from "../../components/AuthLayout";
import API from "../../api/axios";

function ForgotPassword() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    try {
      setLoading(true);

      await API.post("forgot-password/", {
        email: email.trim(),
      });

      setSuccess("OTP has been sent to your email address.");

      // Keep email available for the OTP verification page
      navigate("/verify-otp", {
        state: { email: email.trim() },
      });
    } catch (error) {
      const data = error.response?.data;

      setError(
        data?.detail ||
          data?.email?.[0] ||
          data?.message ||
          "Unable to send OTP. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Forgot password?"
      subtitle="No worries! Enter your registered email address and we'll help you reset your password."
      footer={
        <Link
          to="/login"
          className="inline-flex items-center gap-2 text-[#1f5c46] font-semibold hover:text-[#10261f] transition"
        >
          <ArrowLeft size={16} />
          Back to Login
        </Link>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-semibold text-[#10261f] mb-2">
            Email Address
          </label>

          <div className="relative">
            <Mail
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="email"
              name="email"
              placeholder="Enter your registered email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full pl-12 pr-4 py-3.5 border border-gray-200 rounded-xl outline-none focus:border-[#1f5c46] focus:ring-2 focus:ring-[#1f5c46]/10 transition text-sm"
            />
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-100 text-red-600 text-sm p-3 rounded-xl">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-emerald-50 border border-emerald-100 text-emerald-700 text-sm p-3 rounded-xl flex items-center gap-2">
            <CheckCircle size={18} />
            {success}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[#10261f] hover:bg-[#10261f] disabled:opacity-60 text-white py-3.5 rounded-xl font-semibold flex items-center justify-center gap-2 transition shadow-lg shadow-[#10261f]/10"
        >
          {loading ? (
            <>
              <Loader2 size={19} className="animate-spin" />
              Sending OTP...
            </>
          ) : (
            <>
              Send Verification Code
              <ArrowRight size={18} />
            </>
          )}
        </button>
      </form>
    </AuthLayout>
  );
}

export default ForgotPassword;
