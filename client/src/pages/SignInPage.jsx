import { SignIn } from "@clerk/clerk-react";
import { Link } from "react-router-dom";

const SignInPage = () => {
  return (
    <div className="flex flex-col items-center justify-center gap-8 min-h-screen bg-zinc-100 px-4 py-10">
      <Link to="/" className="flex items-center gap-2 text-zinc-900">
        <span className="size-6 rounded-full border-[3px] border-zinc-900 relative"><span className="absolute -right-1 -top-1 size-2 rounded-full bg-blue-500" /></span>
        <span className="font-display text-lg font-semibold tracking-tight">OnTask</span>
      </Link>
      {/* Komponen SignIn dari Clerk */}
      <SignIn path="/sign-in" signUpUrl="/sign-up" forceRedirectUrl="/dashboard" />
    </div>
  );
};

export default SignInPage;