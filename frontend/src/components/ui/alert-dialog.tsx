"use client";
import * as React from "react";
import { AlertDialog as Primitive } from "radix-ui";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

export const AlertDialog = Primitive.Root;
export const AlertDialogTrigger = Primitive.Trigger;
export const AlertDialogPortal = Primitive.Portal;

function AlertDialogOverlay({ ...props }: React.ComponentProps<typeof Primitive.Overlay>) {
  return <Primitive.Overlay {...props} className="fixed inset-0 z-50 bg-black/45 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in data-[state=closed]:fade-out" />;
}

function AlertDialogContent({ children, ...props }: React.ComponentProps<typeof Primitive.Content>) {
  return <AlertDialogPortal>
    <AlertDialogOverlay />
    <Primitive.Content {...props} className="fixed left-1/2 top-1/2 z-60 w-full max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-lg border bg-card p-5 shadow-xl data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in data-[state=closed]:fade-out data-[state=open]:zoom-in-95 duration-200">
      {children}
    </Primitive.Content>
  </AlertDialogPortal>;
}

function AlertDialogHeader({ ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div {...props} className="flex flex-col gap-1.5 text-left" />;
}

function AlertDialogFooter({ ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div {...props} className="mt-4 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end" />;
}

function AlertDialogTitle({ ...props }: React.ComponentProps<"h2">) {
  return <Primitive.Title {...props} className="text-base font-semibold leading-tight" />;
}

function AlertDialogDescription({ ...props }: React.ComponentProps<typeof Primitive.Description>) {
  return <Primitive.Description {...props} className="mt-1 text-sm leading-relaxed text-muted-foreground" />;
}

function AlertDialogAction({ className, ...props }: React.ComponentProps<"button">) {
  return <Primitive.Action {...props} className={cn(buttonVariants(), "mt-2 sm:mt-0", className)} />;
}

function AlertDialogCancel({ className, ...props }: React.ComponentProps<"button">) {
  return <Primitive.Cancel type="button" {...props} className={cn(buttonVariants({ variant: "outline" }), "mt-2 sm:mt-0", className)} />;
}

export { AlertDialogContent, AlertDialogHeader, AlertDialogFooter, AlertDialogTitle, AlertDialogDescription, AlertDialogAction, AlertDialogCancel };
