"use client";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { AlertCircle } from "lucide-react";

export function CatalogFailure({ message }: { message: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return <div className="panel flex flex-col items-start gap-4 p-5 sm:p-7" role="alert"><div className="flex items-center gap-3 text-destructive"><AlertCircle className="size-5 shrink-0"/><p className="font-medium">{message}</p></div><Button variant="outline" disabled={pending} onClick={() => startTransition(() => router.refresh())}>{pending ? "Retrying…" : "Try again"}</Button></div>;
}
