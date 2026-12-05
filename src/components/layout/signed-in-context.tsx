"use client";
import { createContext, useContext, type ReactNode } from "react";

const SignedInContext = createContext(false);

/** Tells client features whether the visitor is signed in, so guests never fire member-only requests. */
export function SignedInProvider({ signedIn, children }: { signedIn: boolean; children: ReactNode }) {
  return <SignedInContext.Provider value={signedIn}>{children}</SignedInContext.Provider>;
}

export function useSignedIn(): boolean {
  return useContext(SignedInContext);
}
