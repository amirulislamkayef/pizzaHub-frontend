"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Pizza, X } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";

const SignUpPage = () => {
    const router = useRouter();

    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        role: "customer",
    });

    const handleSubmit = async (e) => {
        e.preventDefault();

        setLoading(true);

        const { error } = await authClient.signUp.email({
            name: formData.name,
            email: formData.email,
            password: formData.password,
            role: formData.role,
        });

        setLoading(false);

        if (error) {
            console.log(error.message);
            return;
        }

        router.push("/sign-in");
    };

    return (
        <div className="min-h-screen bg-[#fffaf6] flex items-center justify-center px-4 py-10">

            <div className="w-full max-w-[490px]">

                {/* Header */}
                <div className="flex items-center justify-between mb-5">

                    <div className="bg-[#c74732] text-white p-2.5 rounded-xl rotate-[-8deg]">
                        <Pizza size={25} />
                    </div>

                    <Link href="/">
                        <X size={25} className="text-[#51463f] cursor-pointer" />
                    </Link>

                </div>

                {/* Title */}
                <h1 className="text-4xl font-serif text-[#29221e] mb-6">
                    Lets make it official
                </h1>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-5">

                    {/* Full Name */}
                    <div>
                        <label className="block text-sm font-semibold text-[#51463f] mb-2">
                            Full name
                        </label>

                        <input
                            type="text"
                            placeholder="Your name"
                            required
                            value={formData.name}
                            onChange={(e) =>
                                setFormData({ ...formData, name: e.target.value })
                            }
                            className="w-full h-[50px] px-4 rounded-xl border border-[#e5dcd3] bg-white outline-none focus:border-[#c74732] transition"
                        />
                    </div>

                    {/* Email */}
                    <div>
                        <label className="block text-sm font-semibold text-[#51463f] mb-2">
                            Email address
                        </label>

                        <input
                            type="email"
                            placeholder="you@example.com"
                            required
                            value={formData.email}
                            onChange={(e) =>
                                setFormData({ ...formData, email: e.target.value })
                            }
                            className="w-full h-[50px] px-4 rounded-xl border border-[#e5dcd3] bg-white outline-none focus:border-[#c74732] transition"
                        />
                    </div>

                    {/* Password */}
                    <div>
                        <label className="block text-sm font-semibold text-[#51463f] mb-2">
                            Password
                        </label>

                        <input
                            type="password"
                            placeholder="6+ characters, uppercase & lowercase"
                            required
                            minLength={6}
                            value={formData.password}
                            onChange={(e) =>
                                setFormData({ ...formData, password: e.target.value })
                            }
                            className="w-full h-[50px] px-4 rounded-xl border border-[#e5dcd3] bg-white outline-none focus:border-[#c74732] transition"
                        />
                    </div>

                    {/* Role */}
                    <div>
                        <label className="block text-sm font-semibold text-[#51463f] mb-2">
                            I'm here as
                        </label>

                        <select
                            value={formData.role}
                            onChange={(e) =>
                                setFormData({ ...formData, role: e.target.value })
                            }
                            className="w-full h-[50px] px-4 rounded-xl border border-[#e5dcd3] bg-white outline-none focus:border-[#c74732] cursor-pointer"
                        >
                            <option value="customer">
                                A pizza lover (Customer)
                            </option>

                            <option value="vendor">
                                A restaurant owner (Vendor)
                            </option>
                        </select>
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full h-[60px] bg-[#c74732] hover:bg-[#ae3827] text-white font-bold rounded-xl flex items-center justify-center gap-3 transition duration-300 disabled:opacity-60"
                    >
                        {loading ? "Creating account..." : "Create my account"}

                        {!loading && <ArrowRight size={20} />}
                    </button>
                    {/* Divider */}
                    <div className="flex items-center gap-4 my-5">
                        <div className="h-px bg-[#e5dcd3] flex-1"></div>
                        <span className="text-sm text-[#988b81]">OR</span>
                        <div className="h-px bg-[#e5dcd3] flex-1"></div>
                    </div>

                    {/* Google Signup Button */}
                    <button
                        type="button"
                        className="w-full h-[55px] border border-[#e5dcd3] bg-white hover:bg-[#fff4ed] rounded-xl flex items-center justify-center gap-3 font-semibold text-[#51463f] transition duration-300"
                    >
                        <svg className="w-5 h-5" viewBox="0 0 48 48">
                            <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                            <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.73 7.18l7.28 5.65c4.25-3.92 7.49-9.71 7.49-17.3z" />
                            <path fill="#FBBC05" d="M10.53 28.59A14.5 14.5 0 0 1 9.5 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.52 2.56 10.78l7.97-6.19z" />
                            <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.9-6.15l-7.28-5.65c-2.02 1.35-4.6 2.15-8.62 2.15-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                        </svg>

                        Continue with Google
                    </button>

                </form>

                {/* Sign In */}
                <p className="text-center text-sm text-[#84776e] mt-5">
                    Already one of us?{" "}
                    <Link
                        href="/sign-in"
                        className="font-bold text-[#b94734] hover:underline"
                    >
                        Sign in
                    </Link>
                </p>

                {/* Admin Notice */}
                <p className="text-xs text-[#988b81] mt-7">
                    Admin access is reserved; it cant be created through public
                    registration.
                </p>

            </div>
        </div>
    );
};

export default SignUpPage;