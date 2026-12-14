
"use client";

import { toast } from "@/components/ui/toast";
import Link from "next/link";
import { ArrowRight, Pizza, X } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { redirect } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

const SignUpPage = () => {

    const handleSignUp = async (e) => {
        e.preventDefault();

        const formData = new FormData(e.currentTarget);
        const user = Object.fromEntries(formData.entries());

        const { data, error } = await authClient.signUp.email({
            ...user,
        });

        if (data) {
            toast.add({
                title: "Congratulations",
                description: "Sign Up successful",
            });

            redirect("/");
        }

        if (error) {
            toast.add({
                type: "error",
                description: "Sign Up failed. Please try again",
            });
        }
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
                        <X size={25} className="text-[#51463f]" />
                    </Link>

                </div>

                {/* Title */}
                <h1 className="text-4xl font-serif text-[#29221e] mb-6">
                    Lets make it official
                </h1>

                {/* Form */}
                <form onSubmit={handleSignUp} className="space-y-5">

                    {/* Full Name */}
                    <div className="space-y-2">
                        <Label className="text-[#51463f]">
                            Full name
                        </Label>

                        <Input
                            name="name"
                            type="text"
                            placeholder="Your name"
                            required
                            className="h-[50px] rounded-xl bg-white border-[#e5dcd3] focus-visible:ring-[#c74732]"
                        />
                    </div>

                    {/* Email */}
                    <div className="space-y-2">
                        <Label className="text-[#51463f]">
                            Email address
                        </Label>

                        <Input
                            name="email"
                            type="email"
                            placeholder="you@example.com"
                            required
                            className="h-[50px] rounded-xl bg-white border-[#e5dcd3] focus-visible:ring-[#c74732]"
                        />
                    </div>

                    {/* Password */}
                    <div className="space-y-2">
                        <Label className="text-[#51463f]">
                            Password
                        </Label>

                        <Input
                            name="password"
                            type="password"
                            placeholder="6+ characters, uppercase & lowercase"
                            required
                            minLength={6}
                            className="h-[50px] rounded-xl bg-white border-[#e5dcd3] focus-visible:ring-[#c74732]"
                        />
                    </div>

                    {/* Role */}
                    <div className="space-y-2">
                        <Label className="text-[#51463f]">
                            Im here as
                        </Label>

                        <Select name="role" defaultValue="customer">
                            <SelectTrigger className="h-[50px] rounded-xl bg-white border-[#e5dcd3] focus:ring-[#c74732]">
                                <SelectValue placeholder="Select your role" />
                            </SelectTrigger>

                            <SelectContent>
                                <SelectItem value="customer">
                                    A pizza lover (Customer)
                                </SelectItem>

                                <SelectItem value="vendor">
                                    A restaurant owner (Vendor)
                                </SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Submit Button */}
                    <Button
                        type="submit"
                        className="w-full h-[60px] bg-[#c74732] hover:bg-[#ae3827] text-white font-bold rounded-xl gap-3"
                    >
                        Create my account
                        <ArrowRight size={20} />
                    </Button>

                    {/* Divider */}
                    <div className="flex items-center gap-4 my-5">
                        <div className="h-px bg-[#e5dcd3] flex-1" />
                        <span className="text-sm text-[#988b81]">OR</span>
                        <div className="h-px bg-[#e5dcd3] flex-1" />
                    </div>

                    {/* Google Signup */}
                    <Button
                        type="button"
                        variant="outline"
                        className="w-full h-[55px] border-[#e5dcd3] bg-white hover:bg-[#fff4ed] rounded-xl text-[#51463f] gap-3"
                    >
                        <svg className="w-5 h-5" viewBox="0 0 48 48">
                            <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                            <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.73 7.18l7.28 5.65c4.25-3.92 7.49-9.71 7.49-17.3z" />
                            <path fill="#FBBC05" d="M10.53 28.59A14.5 14.5 0 0 1 9.5 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.52 2.56 10.78l7.97-6.19z" />
                            <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.9-6.15l-7.28-5.65c-2.02 1.35-4.6 2.15-8.62 2.15-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                        </svg>

                        Continue with Google
                    </Button>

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
                    Admin access is reserved; it cant be created through public registration.
                </p>

            </div>
        </div>
    );
};

export default SignUpPage;
