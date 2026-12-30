"use client";
import { Dialog } from "radix-ui";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
export const Sheet = Dialog.Root;
export const SheetTrigger = Dialog.Trigger;
export const SheetClose = Dialog.Close;
export const SheetTitle = Dialog.Title;
export const SheetDescription = Dialog.Description;
export function SheetContent({ children }: { children: React.ReactNode }) {
  return <Dialog.Portal>
    <Dialog.Overlay className="fixed inset-0 z-50 bg-black/45 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in data-[state=closed]:fade-out" />
    <Dialog.Content className="fixed inset-y-0 left-0 z-60 flex w-[min(22rem,calc(100vw-24px))] flex-col overflow-y-auto overscroll-contain border-r bg-card p-5 shadow-xl data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:slide-in-from-left data-[state=closed]:slide-out-to-left duration-250">
      <Dialog.Close asChild><Button aria-label="Close menu" variant="ghost" size="icon" className="absolute right-3 top-3"><X /></Button></Dialog.Close>
      {children}
    </Dialog.Content>
  </Dialog.Portal>;
}
