import { SignedIn, SignedOut } from "@clerk/nextjs";
import React from "react";

interface AuthWrapperProps {
  children: React.ReactNode;
  fallback: React.ReactNode;
}

export default function AuthWrapper({ children, fallback }: AuthWrapperProps) {
  return (
    <>
      <SignedIn>
        {children}
      </SignedIn>
      <SignedOut>
        {fallback}
      </SignedOut>
    </>
  );
}
