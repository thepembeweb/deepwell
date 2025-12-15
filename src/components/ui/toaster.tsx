"use client";

import { Toaster as SonnerToaster } from "sonner";

export function Toaster() {
  return (
    <SonnerToaster
      position="bottom-right"
      toastOptions={{
        style: {
          background: "white",
          border: "1px solid #e5e7eb",
          borderRadius: "12px",
          boxShadow: "0 10px 40px -10px rgba(0, 0, 0, 0.1)",
        },
        className: "font-sans",
      }}
      closeButton
      richColors
    />
  );
}
