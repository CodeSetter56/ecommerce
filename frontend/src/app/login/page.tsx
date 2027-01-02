"use client";
import { useState, type SubmitEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowRight, LoaderCircle } from "lucide-react";
import { useAuth } from "@/auth/AuthProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthLayout } from "@/components/auth-layout";
export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault(); setError(null); setSubmitting(true);
    try { const message = await login({ email, password }); toast.success(message); router.push("/"); }
    catch (err) { const message = err instanceof Error ? err.message : "Something went wrong. Try again."; setError(message); toast.error(message); }
    finally { setSubmitting(false); }
  }
  return <AuthLayout title="Log in" description="Enter your credentials to continue.">
    <form onSubmit={handleSubmit} className="grid gap-5" noValidate>
      <div className="grid gap-2"><Label htmlFor="email">Email</Label><Input name="email" id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required/></div>
      <div className="grid gap-2"><Label htmlFor="password">Password</Label><Input name="password" id="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required/></div>
      {error && <p role="alert" className="field-error">{error}</p>}
      <Button type="submit" size="lg" disabled={submitting}>{submitting ? <><LoaderCircle className="animate-spin"/>Logging in…</> : <>Log in <ArrowRight/></>}</Button>
    </form>
    <div className="mt-6 border-t pt-4 text-sm text-muted-foreground">No account? <Link href="/register" className="text-link">Register</Link></div>
  </AuthLayout>;
}
