import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Layout from "@/components/layout/Layout";
import { useAuth } from "@/contexts/AuthContext";
import { Mail, Lock, User, Loader2, CheckCircle2 } from "lucide-react";

const GoogleIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
    />
  </svg>
);

const Login = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { login, signup, loginWithGoogle, sendPasswordReset } = useAuth();

  const [isSignup, setIsSignup] = useState(location.pathname === "/signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [error, setError] = useState("");
  const [resetNotice, setResetNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const from = (location.state as { from?: string } | null)?.from || "/account";

  // Sync form mode with URL when navigating between /login and /signup
  useEffect(() => {
    setIsSignup(location.pathname === "/signup");
    setError("");
    setResetNotice("");
  }, [location.pathname]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setResetNotice("");

    if (isSignup) {
      if (password.length < 6) {
        setError("Password must be at least 6 characters.");
        return;
      }
      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }
      if (!firstName.trim() || !lastName.trim()) {
        setError("First and last name are required.");
        return;
      }
      setSubmitting(true);
      try {
        const result = await signup({
          email,
          password,
          firstName: firstName.trim(),
          lastName: lastName.trim(),
        });
        if (result.success) navigate(from);
        else setError(result.error || "Signup failed.");
      } finally {
        setSubmitting(false);
      }
    } else {
      setSubmitting(true);
      try {
        const result = await login(email, password);
        if (result.success) navigate(from);
        else setError(result.error || "Login failed.");
      } finally {
        setSubmitting(false);
      }
    }
  };

  const handleGoogleSignIn = async () => {
    setError("");
    setResetNotice("");
    setSubmitting(true);
    try {
      const result = await loginWithGoogle();
      if (result.success) navigate(from);
      else setError(result.error || "Google sign-in failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async () => {
    setError("");
    setResetNotice("");
    setSubmitting(true);
    try {
      const result = await sendPasswordReset(email);
      if (result.success) {
        setResetNotice(
          `Password reset link sent to ${email.trim().toLowerCase()}. Please check your inbox and spam folder.`
        );
      } else {
        setError(result.error || "Could not send password reset email.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout>
      <div className="pt-[102px] md:pt-32 px-4 md:px-8 pb-20">
        <div className="max-w-md mx-auto bg-white dark:bg-[#0c1622] border border-slate-200 dark:border-[#1a2d40] rounded-2xl p-6 sm:p-8 shadow-sm">
          <h1 className="text-3xl md:text-4xl font-serif font-bold tracking-tight mb-2 text-center text-slate-900 dark:text-white">
            {isSignup ? "Create Account" : "Sign In"}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 text-center mb-8">
            {isSignup
              ? "Join the CBR AQUA CULTURE community."
              : "Welcome back to CBR AQUA CULTURE."}
          </p>

          {error && (
            <div className="mb-6 bg-destructive/10 border border-destructive/20 text-destructive text-xs sm:text-sm p-3.5 rounded-xl">
              {error}
            </div>
          )}

          {resetNotice && (
            <div className="mb-6 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/50 text-emerald-700 dark:text-emerald-300 text-xs sm:text-sm p-3.5 rounded-xl flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{resetNotice}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignup && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold tracking-[0.1em] uppercase text-slate-600 dark:text-slate-300 mb-1.5">
                    First Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      required
                      disabled={submitting}
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="First name"
                      className="w-full rounded-xl border border-slate-200 dark:border-[#1d3247] bg-transparent pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:border-sky-500 transition-colors"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-bold tracking-[0.1em] uppercase text-slate-600 dark:text-slate-300 mb-1.5">
                    Last Name
                  </label>
                  <input
                    required
                    disabled={submitting}
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Last name"
                    className="w-full rounded-xl border border-slate-200 dark:border-[#1d3247] bg-transparent px-3 py-2.5 text-sm focus:outline-none focus:border-sky-500 transition-colors"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-[11px] font-bold tracking-[0.1em] uppercase text-slate-600 dark:text-slate-300 mb-1.5">
                Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  disabled={submitting}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-slate-200 dark:border-[#1d3247] bg-transparent pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:border-sky-500 transition-colors"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-[11px] font-bold tracking-[0.1em] uppercase text-slate-600 dark:text-slate-300">
                  Password
                </label>
                {!isSignup && (
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleForgotPassword}
                    className="text-[11px] font-medium text-sky-600 dark:text-sky-400 hover:underline"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  disabled={submitting}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-200 dark:border-[#1d3247] bg-transparent pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:border-sky-500 transition-colors"
                />
              </div>
            </div>

            {isSignup && (
              <div>
                <label className="block text-[11px] font-bold tracking-[0.1em] uppercase text-slate-600 dark:text-slate-300 mb-1.5">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    disabled={submitting}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-slate-200 dark:border-[#1d3247] bg-transparent pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:border-sky-500 transition-colors"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#0a2540] dark:bg-[#00c8f8] text-white dark:text-slate-950 py-3.5 rounded-full text-xs font-bold tracking-[0.18em] uppercase hover:opacity-90 transition-all flex items-center justify-center gap-2 disabled:opacity-60 mt-2"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{isSignup ? "Create Account" : "Sign In"}</span>
            </button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200 dark:border-[#1a2d40]" />
            </div>
            <div className="relative flex justify-center text-[11px] uppercase">
              <span className="bg-white dark:bg-[#0c1622] px-3 text-slate-400 font-semibold">
                Or continue with
              </span>
            </div>
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={handleGoogleSignIn}
            className="w-full bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 py-3 rounded-full text-xs font-bold transition-all flex items-center justify-center gap-2.5 disabled:opacity-60"
          >
            <GoogleIcon className="w-4 h-4" />
            <span>Continue with Google</span>
          </button>

          <div className="mt-7 text-center">
            <button
              type="button"
              disabled={submitting}
              onClick={() => {
                setError("");
                setResetNotice("");
                if (isSignup) {
                  navigate("/login");
                } else {
                  navigate("/signup");
                }
              }}
              className="text-xs text-slate-500 dark:text-slate-400 underline underline-offset-4 hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              {isSignup
                ? "Already have an account? Sign in"
                : "Don't have an account? Create one"}
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Login;
