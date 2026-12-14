"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Camera, Pizza, X } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { uploadImage } from "@/lib/api";
import { toast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRouter } from "next/navigation";

const inputCls = "h-[50px] rounded-xl bg-white dark:bg-background border-[#e5dcd3] focus-visible:ring-[#c74732]";

export default function SignUpPage() {
  const router = useRouter();
  const fileRef = useRef(null);
  const [role, setRole] = useState("customer");
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const pickImage = (file) => {
    setError("");
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type)) { setError("Please choose a JPEG, PNG, WebP or GIF image."); return; }
    if (file.size > 5 * 1024 * 1024) { setError("Image must be under 5 MB."); return; }
    setImageFile(file);
    setPreview(URL.createObjectURL(file));
  };
  const removeImage = () => { setImageFile(null); setPreview(""); if (fileRef.current) fileRef.current.value = ""; };

  const handleSignUp = async (e) => {
    e.preventDefault();
    setBusy(true); setError("");
    try {
      const fd = new FormData(e.currentTarget);
      let imageUrl = undefined;
      if (imageFile) {

        try { imageUrl = (await uploadImage(imageFile)).url; }
        catch (upErr) { throw new Error(`Image upload failed: ${upErr.message}. Remove the photo or try again.`); }
      }
      const { error: err } = await authClient.signUp.email({
        name: String(fd.get("name") || ""), email: String(fd.get("email") || ""),
        password: String(fd.get("password") || ""), role, image: imageUrl,
      });
      if (err) throw new Error(err.message || "Sign up failed");
      toast.add({ title: "Congratulations", description: "Account created — welcome to PizzaHub!" });
      router.push("/dashboard"); router.refresh();
    } catch (ex) { setError(ex.message); toast.add({ type: "error", title: "Sign Up failed", description: ex.message }); }
    finally { setBusy(false); }
  };

  return (
    <div className="min-h-screen bg-[#fffaf6] dark:bg-background flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-[490px]">
        <div className="flex items-center justify-between mb-5">
          <div className="bg-[#c74732] text-white p-2.5 rounded-xl rotate-[-8deg]"><Pizza size={25} /></div>
          <Link href="/" aria-label="Close"><X size={25} /></Link>
        </div>
        <h1 className="text-4xl font-serif mb-6">Lets make it official</h1>
        <form onSubmit={handleSignUp} className="space-y-5">
          <div className="space-y-2">
            <Label>Full name</Label>
            <Input name="name" type="text" placeholder="Your name" required className={inputCls} />
          </div>
          <div className="space-y-2">
            <Label>Email address</Label>
            <Input name="email" type="email" placeholder="you@example.com" required className={inputCls} />
          </div>
          <div className="space-y-2">
            <Label>Password</Label>
            <Input name="password" type="password" placeholder="6+ characters" required minLength={6} className={inputCls} />
          </div>
          <div className="space-y-2">
            <Label>Im here as</Label>
            <select value={role} onChange={(e) => setRole(e.target.value)} className="h-[50px] w-full rounded-xl border border-[#e5dcd3] bg-white dark:bg-background px-3">
              <option value="customer">A pizza lover (Customer)</option>
              <option value="vendor">A restaurant owner (Vendor)</option>
            </select>
            <p className="text-xs text-muted-foreground">Admin accounts are created manually by the site owner — never through this form.</p>
          </div>
          <div className="space-y-2">
            <Label>Profile photo <span className="font-normal text-muted-foreground">(optional)</span></Label>
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="hidden" onChange={(e) => pickImage(e.target.files?.[0])} />
            {preview ? (
              <div className="flex items-center gap-3">
                <Image src={preview} alt="Profile preview" width={56} height={56} unoptimized className="size-14 rounded-full object-cover border" />
                <button type="button" onClick={() => fileRef.current?.click()} className="text-sm font-semibold text-red-700 hover:underline">Change image</button>
                <button type="button" onClick={removeImage} className="text-sm font-semibold text-muted-foreground hover:underline">Remove</button>
              </div>
            ) : (
              <button type="button" onClick={() => fileRef.current?.click()} className="flex h-[50px] w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#e5dcd3] bg-white dark:bg-background text-sm font-medium hover:border-red-700">
                <Camera className="size-4 text-red-700" /> Upload profile photo
              </button>
            )}
          </div>
          {error && <p className="rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 px-4 py-3 text-sm text-red-800 dark:text-red-200">{error}</p>}
          <Button type="submit" disabled={busy} className="w-full h-[60px] bg-[#c74732] hover:bg-[#ae3827] text-white font-bold rounded-xl gap-3">
            {busy ? "Creating your account…" : <>Create my account <ArrowRight size={20} /></>}
          </Button>
          <div className="flex items-center gap-4 my-2"><div className="h-px bg-[#e5dcd3] flex-1" /><span className="text-sm text-[#988b81]">OR</span><div className="h-px bg-[#e5dcd3] flex-1" /></div>
          <Button type="button" variant="outline" onClick={() => authClient.signIn.social({ provider: "google", callbackURL: "/dashboard" })} className="w-full h-[55px] border-[#e5dcd3] bg-white dark:bg-background rounded-xl font-semibold gap-3">
            Continue with Google
          </Button>
        </form>
        <p className="text-center text-sm text-[#84776e] mt-5">Already one of us? <Link href="/sign-in" className="font-bold text-[#b94734] hover:underline">Sign in</Link></p>
      </div>
    </div>
  );
}
