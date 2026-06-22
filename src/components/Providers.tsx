"use client";

import { SessionProvider } from "next-auth/react";
import { Toaster } from "react-hot-toast";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      {children}
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            borderRadius: "12px",
            background: "#1f2a37",
            color: "#fff",
            fontSize: "14px",
          },
          success: { iconTheme: { primary: "#d8f000", secondary: "#1f2a37" } },
        }}
      />
    </SessionProvider>
  );
}
