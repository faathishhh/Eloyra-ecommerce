
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Mail, ArrowRight, ArrowLeft, ShieldCheck, Loader2 } from "lucide-react";
import AuthLayout from "../../components/AuthLayout";
import API from "../../api/axios";

function VerifyOTP() {
    const location = useLocation();
    const navigate = useNavigate();

    const email = location.state?.email || "";

    const [otp, setOtp] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (otp.length !== 6) {
            setError("Please enter a valid 6-digit OTP.");
            return;
        }

        try {
            setLoading(true);

            await API.post("verify-otp/", {
                email,
                otp
            });

            navigate("/reset-password", {
                state: { email, otp }
            });

        } catch (error) {
            const data = error.response?.data;

            setError(
                data?.detail ||
                data?.otp?.[0] ||
                data?.message ||
                "Invalid OTP. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthLayout
            title="Verify your email"
            subtitle="Enter the verification code sent to your registered email address."
            footer={
                <Link
                    to="/forgot-password"
                    className="inline-flex items-center gap-2 text-[#1f5c46] font-semibold hover:text-[#10261f]"
                >
                    <ArrowLeft size={16} />
                    Back
                </Link>
            }
        >
            <form onSubmit={handleSubmit} className="space-y-5">

                <div className="text-center mb-6">
                    <div className="w-16 h-16 rounded-2xl bg-[#f4efe4] text-[#1f5c46] flex items-center justify-center mx-auto mb-4">
                        <ShieldCheck size={30} />
                    </div>

                    <p className="text-sm text-gray-500">
                        Verification code sent to
                    </p>

                    <p className="text-sm font-semibold text-[#10261f] mt-1">
                        {email || "Your registered email"}
                    </p>
                </div>

                <div>
                    <label className="block text-sm font-semibold text-[#10261f] mb-2">
                        Enter OTP
                    </label>

                    <input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        placeholder="000000"
                        value={otp}
                        onChange={(e) =>
                            setOtp(e.target.value.replace(/\D/g, ""))
                        }
                        required
                        className="w-full text-center tracking-[0.6em] text-2xl font-bold py-4 border border-gray-200 rounded-xl outline-none focus:border-[#1f5c46] focus:ring-2 focus:ring-[#1f5c46]/10"
                    />
                </div>

                {error && (
                    <div className="bg-red-50 border border-red-100 text-red-600 text-sm p-3 rounded-xl">
                        {error}
                    </div>
                )}

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-[#10261f] hover:bg-[#10261f] disabled:opacity-60 text-white py-3.5 rounded-xl font-semibold flex items-center justify-center gap-2 transition"
                >
                    {loading ? (
                        <>
                            <Loader2 size={19} className="animate-spin" />
                            Verifying...
                        </>
                    ) : (
                        <>
                            Verify OTP
                            <ArrowRight size={18} />
                        </>
                    )}
                </button>

            </form>
        </AuthLayout>
    );
}

export default VerifyOTP;
