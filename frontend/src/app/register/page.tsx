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
export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault(); setError(null); setSubmitting(true);
    try { const message = await register({ email, username, password }); toast.success(message); router.push("/"); }
    catch (err) { const message = err instanceof Error ? err.message : "Something went wrong. Try again."; setError(message); toast.error(message); }
    finally { setSubmitting(false); }
  }
  return <AuthLayout title="Create account" description="Pick a username and password to get started.">
    <form onSubmit={handleSubmit} className="grid gap-5" noValidate>
      <div className="grid gap-2"><Label htmlFor="email">Email</Label><Input id="email" name="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required/></div>
      <div className="grid gap-2"><Label htmlFor="username">Username</Label><Input id="username" name="username" autoComplete="username" minLength={3} maxLength={32} value={username} onChange={(e) => setUsername(e.target.value)} required/></div>
      <div className="grid gap-2"><Label htmlFor="password">Password</Label><Input id="password" name="password" type="password" autoComplete="new-password" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} aria-describedby="password-requirements" required/><p id="password-requirements" className="text-sm leading-relaxed text-muted-foreground">Min 8 chars with an uppercase letter, a number and a special character.</p></div>
      {error && <p role="alert" className="field-error">{error}</p>}
      <Button type="submit" size="lg" disabled={submitting}>{submitting ? <><LoaderCircle className="animate-spin"/>Creating account…</> : <>Register <ArrowRight/></>}</Button>
    </form>
    <div className="mt-6 border-t pt-4 text-sm text-muted-foreground">Already have an account? <Link href="/login" className="text-link">Log in</Link></div>
  </AuthLayout>;
}
