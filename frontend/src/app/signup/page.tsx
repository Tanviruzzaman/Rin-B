import { Suspense } from "react";
import { AuthView } from "@/components/auth/AuthView";

export default function SignUpPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl px-4 py-10 text-sm text-slate-500">
          Loading registration...
        </div>
      }
    >
      <AuthView initialMode="signup" />
    </Suspense>
  );
}
