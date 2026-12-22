
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import {
    Mail,
    ArrowRight,
    ArrowLeft,
    ShieldCheck,
    Loader2,
} from "lucide-react";

import AuthLayout from "../../components/AuthLayout";
import API from "../../api/axios";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

const otpSchema = z.object({
    otp: z
        .string()
        .length(6, "Please enter a valid 6-digit OTP.")
        .regex(/^\d{6}$/, "OTP must contain only numbers."),
});

function VerifyOTP() {
    const location = useLocation();
    const navigate = useNavigate();

    const email = location.state?.email || "";

    const {
        register,
        handleSubmit,
        setError,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(otpSchema),
        defaultValues: {
            otp: "",
        },
    });

    const verifyMutation = useMutation({
        mutationFn: async (formData) => {
            await API.post("verify-otp/", {
                email,
                otp: formData.otp,
            });

            return formData.otp;
        },

        onSuccess: (otp) => {
            navigate("/reset-password", {
                state: { email, otp },
            });
        },

        onError: (error) => {
            const data = error.response?.data;

            setError("root.server", {
                type: "server",
                message:
                    data?.detail ||
                    data?.otp?.[0] ||
                    data?.message ||
                    "Invalid OTP. Please try again.",
            });
        },
    });

    const onSubmit = (formData) => {
        verifyMutation.mutate(formData);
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
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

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
                    <Label
                        htmlFor="otp"
                        className="block text-sm font-semibold text-[#10261f] mb-2"
                    >
                        Enter OTP
                    </Label>

                    <Input
                        id="otp"
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        placeholder="000000"
                        autoComplete="one-time-code"
                        {...register("otp", {
                            onChange: (event) => {
                                event.target.value =
                                    event.target.value.replace(/\D/g, "");
                            },
                        })}
                        className="w-full text-center tracking-[0.6em] text-2xl font-bold py-4 border border-gray-200 rounded-xl focus-visible:border-[#1f5c46] focus-visible:ring-[#1f5c46]/10"
                    />

                    {errors.otp && (
                        <p className="text-red-600 text-sm mt-2">
                            {errors.otp.message}
                        </p>
                    )}
                </div>

                {errors.root?.server && (
                    <div className="bg-red-50 border border-red-100 text-red-600 text-sm p-3 rounded-xl">
                        {errors.root.server.message}
                    </div>
                )}

                <Button
                    type="submit"
                    disabled={verifyMutation.isPending}
                    className="w-full bg-[#10261f] hover:bg-[#1f5c46] disabled:opacity-60 text-white py-3.5 rounded-xl font-semibold flex items-center justify-center gap-2 transition"
                >
                    {verifyMutation.isPending ? (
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
                </Button>

            </form>
        </AuthLayout>
    );
}

export default VerifyOTP;
