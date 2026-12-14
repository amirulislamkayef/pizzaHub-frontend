"use client";

import Link from "next/link";
import { Pizza, X, Mail, Lock, Eye, EyeOff } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/toast"
import { authClient } from "@/lib/auth-client"
import { useRouter } from "next/navigation"

export default function SignInPage() {
    const [showPassword, setShowPassword] = useState(false);

    const router = useRouter();

    const handleLogin = async (e) => {
        e.preventDefault();

        const formData = new FormData(e.currentTarget);
        const user = Object.fromEntries(formData.entries());

        const { data, error } = await authClient.signIn.email({
            email: user.email,
            password: user.password,
        });

        if (error) {
            toast.add({
                type: "error",
                title: "Login Failed",
                description: error.message || "Please try again",
            });
            return;
        }

        if (data) {
            toast.add({
                title: "Congratulations",
                description: "Login successful",
            });

            router.push("/dashboard");
            router.refresh();
        }
    };

    return (
        <div className="min-h-screen bg-[#fffaf6] flex items-center justify-center px-4 py-10">

            <div className="w-full max-w-md bg-white rounded-2xl shadow-lg border border-orange-100 p-8 relative">

                {/* Close Button */}
                <Link
                    href="/"
                    className="absolute right-5 top-5 text-gray-400 hover:text-[#c74732]"
                >
                    <X size={22} />
                </Link>

                {/* Logo */}
                <div className="flex flex-col items-center mb-8">

                    <div className="bg-[#c74732] p-3 rounded-xl mb-3">
                        <Pizza className="text-white" size={30} />
                    </div>

                    <h1 className="text-3xl font-bold text-[#c74732]">
                        PizzaHub
                    </h1>

                    <p className="text-gray-500 text-sm mt-2">
                        Welcome back! Sign in to your account.
                    </p>

                </div>

                {/* Sign In Form */}
                <form onSubmit={handleLogin} className="space-y-5">

                    {/* Email */}
                    <div className="space-y-2">
                        <Label htmlFor="email">Email Address</Label>

                        <div className="relative">
                            <Mail
                                size={18}
                                className="absolute left-3 top-3 text-gray-400"
                            />

                            <Input
                                id="email"
                                name="email"
                                type="email"
                                placeholder="Enter your email"
                                className="pl-10 h-11"
                                required
                            />
                        </div>
                    </div>

                    {/* Password */}
                    <div className="space-y-2">
                        <div className="flex justify-between items-center">
                            <Label htmlFor="password">Password</Label>

                            <Link
                                href="/forgot-password"
                                className="text-sm text-[#c74732] hover:underline"
                            >
                                Forgot password?
                            </Link>
                        </div>

                        <div className="relative">
                            <Lock
                                size={18}
                                className="absolute left-3 top-3 text-gray-400"
                            />

                            <Input
                                id="password"
                                name="password"
                                type={showPassword ? "text" : "password"}
                                placeholder="Enter your password"
                                className="pl-10 pr-10 h-11"
                                required
                            />

                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </div>

                    {/* Remember Me */}
                    <div className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            id="remember"
                            className="accent-[#c74732]"
                        />

                        <Label
                            htmlFor="remember"
                            className="text-sm text-gray-600 cursor-pointer"
                        >
                            Remember me
                        </Label>
                    </div>

                    {/* Sign In Button */}
                    <Button
                        type="submit"
                        className="w-full h-11 bg-[#c74732] hover:bg-[#a93625] text-white font-semibold"
                    >
                        Sign In
                    </Button>

                </form>

                {/* Divider */}
                <div className="flex items-center gap-3 my-6">
                    <div className="h-px bg-gray-200 flex-1"></div>
                    <span className="text-sm text-gray-400">OR</span>
                    <div className="h-px bg-gray-200 flex-1"></div>
                </div>

                {/* Google Button */}
                <Button
                    type="button"
                    variant="outline"
                    onClick={() => authClient.signIn.social({ provider: "google", callbackURL: "/dashboard" })}
                    className="w-full h-11 border-gray-300 hover:bg-orange-50"
                >
                    <svg viewBox="0 0 48 48" className="w-5 h-5 mr-2">
                        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.74 7.18l7.26 5.64c4.24-3.91 7.52-9.66 7.52-17.29z" />
                        <path fill="#FBBC05" d="M10.54 28.59A14.4 14.4 0 0 1 9.5 24c0-1.59.28-3.13.77-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.88.93 7.55 2.56 10.78l7.98-6.19z" />
                        <path fill="#34A853" d="M24 48c6.47 0 11.9-2.13 15.86-5.81l-7.26-5.64c-2.01 1.35-4.58 2.15-8.6 2.15-6.26 0-11.57-4.22-13.46-9.91l-7.98 6.19C6.51 43.62 14.62 48 24 48z" />
                    </svg>

                    Continue with Google
                </Button>

                {/* Sign Up Link */}
                <p className="text-center text-sm text-gray-500 mt-7">
                    Dont have an account?{" "}
                    <Link
                        href="/sign-up"
                        className="text-[#c74732] font-semibold hover:underline"
                    >
                        Sign Up
                    </Link>
                </p>

            </div>
        </div>
    );
}