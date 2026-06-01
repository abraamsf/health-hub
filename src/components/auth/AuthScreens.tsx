"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { auth } from "@/lib/firebase";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile, GoogleAuthProvider, signInWithPopup } from "firebase/auth";

type AuthView = "landing" | "login" | "register";

function HeartIcon({ className = "w-8 h-8" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden>
      <path
        d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
        fill="currentColor"
      />
    </svg>
  );
}

/** Decorative bar preview for the hero panel */
function HeroChartPreview() {
  const heights = [42, 68, 55, 82, 71, 90, 74];
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  return (
    <div className="mt-10 rounded-2xl bg-[#1c1c1e] p-6 border border-[#2c2c2e]">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#636366] mb-4">
        Weekly average
      </p>
      <div className="flex items-end gap-3 h-32">
        {heights.map((h, i) => (
          <div key={days[i]} className="flex-1 flex flex-col items-center gap-2">
            <div
              className="w-full max-w-[40px] rounded-t-md mx-auto"
              style={{
                height: `${h}%`,
                background: "linear-gradient(180deg, #e08898 0%, #c9607a 100%)",
              }}
            />
            <span className="text-[11px] text-[#636366]">{days[i]}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AuthScreens() {
  const { user } = useAuth();
  const [view, setView] = useState<AuthView>("landing");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleRegister(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const form = e.currentTarget;
    const fd = new FormData(form);
    const name = fd.get("name") as string;
    const email = fd.get("email") as string;
    const password = fd.get("password") as string;

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(userCredential.user, { displayName: name });
      
      form.reset();
      // Setting view to login or relying on AuthContext state update
      // Since AuthContext will detect the login automatically, it should transition out of AuthScreens.
    } catch (err: any) {
      setError(err.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleLogin(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const fd = new FormData(e.currentTarget);
    const email = fd.get("email") as string;
    const password = fd.get("password") as string;

    try {
      await signInWithEmailAndPassword(auth, email, password);
      // AuthContext will handle the state update automatically
    } catch (err: any) {
      setError(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleSignIn() {
    setError("");
    setLoading(true);
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
      // AuthContext handles the state update
    } catch (err: any) {
      setError(err.message || "Google sign-in failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen text-white">
      <div className="min-h-screen w-full max-w-[1200px] mx-auto lg:grid lg:grid-cols-[1fr_420px] xl:grid-cols-[1.1fr_440px]">
        {/* Hero — visible on all sizes; compact on small screens */}
        <section className="flex flex-col justify-center px-8 py-12 lg:py-16 lg:px-14 lg:border-r lg:border-[#2c2c2e]">
          <div className="flex items-center gap-3 text-[#c9607a]">
            <HeartIcon className="w-10 h-10" />
            <span className="text-sm font-semibold uppercase tracking-widest text-[#8e8e93]">
              Health monitor
            </span>
          </div>
          <h1 className="mt-6 text-4xl lg:text-5xl font-bold tracking-tight leading-[1.1] max-w-xl">
            Heart rate tracking, simplified.
          </h1>
          <p className="mt-4 text-lg text-[#8e8e93] max-w-lg leading-relaxed">
            Log in to view live BPM charts, weekly trends, and ESP32 sensor data — on any screen size.
          </p>
          <ul className="mt-8 space-y-3 text-[#ebebf5]">
            {[
              "Real-time updates via WebSocket",
              "Day, week, month, and year views",
              "Secure personal dashboard",
            ].map((item) => (
              <li key={item} className="flex items-center gap-3 text-[15px]">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#c9607a]/20 text-[#c9607a] text-xs">
                  ✓
                </span>
                {item}
              </li>
            ))}
          </ul>
          <div className="hidden md:block">
            <HeroChartPreview />
          </div>
        </section>

        {/* Auth panel */}
        <section className="flex flex-col justify-center px-8 py-10 lg:px-10 lg:py-16 bg-[#0a0a0a] lg:bg-black">
          <div className="w-full max-w-[400px] mx-auto lg:mx-0 lg:max-w-none">
            {view === "landing" && (
              <div>
                <h2 className="text-2xl font-bold tracking-tight">Get started</h2>
                <p className="mt-2 text-[#8e8e93] text-[15px]">
                  Create an account or sign in to open your dashboard.
                </p>
                <div className="mt-8 flex flex-col sm:flex-row lg:flex-col gap-3">
                  <button
                    type="button"
                    onClick={() => setView("register")}
                    className="flex-1 rounded-xl bg-[#c9607a] text-white py-3.5 px-6 text-[15px] font-semibold hover:bg-[#d4748a] transition-colors"
                  >
                    Create account
                  </button>
                  <button
                    type="button"
                    onClick={() => setView("login")}
                    className="flex-1 rounded-xl bg-[#1c1c1e] text-white py-3.5 px-6 text-[15px] font-semibold border border-[#3a3a3c] hover:bg-[#2c2c2e] transition-colors"
                  >
                    Sign in
                  </button>
                </div>
              </div>
            )}

            {view === "register" && (
              <div>
                <button
                  type="button"
                  onClick={() => { setView("landing"); setError(""); }}
                  className="text-[#0a84ff] text-sm font-medium mb-6 hover:underline"
                >
                  ← Back
                </button>
                <h2 className="text-2xl font-bold tracking-tight">Create account</h2>
                <p className="mt-2 text-[#8e8e93] text-[15px]">Register to save your heart rate history.</p>
                <form onSubmit={handleRegister} className="mt-8 flex flex-col gap-4">
                  <label className="block">
                    <span className="auth-label">Full name</span>
                    <input name="name" required className="auth-input-dark" placeholder="Jane Doe" />
                  </label>
                  <label className="block">
                    <span className="auth-label">Email</span>
                    <input name="email" type="email" required className="auth-input-dark" placeholder="you@example.com" />
                  </label>
                  <label className="block">
                    <span className="auth-label">Password</span>
                    <input
                      name="password"
                      type="password"
                      required
                      minLength={6}
                      className="auth-input-dark"
                      placeholder="At least 6 characters"
                    />
                  </label>
                  {error && <p className="text-[#ff453a] text-sm">{error}</p>}
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-xl bg-[#c9607a] text-white py-3.5 font-semibold hover:bg-[#d4748a] disabled:opacity-50 transition-colors"
                  >
                    {loading ? "Creating…" : "Register"}
                  </button>
                  <div className="relative mt-2 mb-2">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-[#2c2c2e]"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                      <span className="px-2 bg-black text-[#8e8e93]">Or continue with</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleGoogleSignIn}
                    disabled={loading}
                    className="flex w-full items-center justify-center gap-3 rounded-xl bg-white text-black py-3.5 font-semibold hover:bg-gray-100 disabled:opacity-50 transition-colors"
                  >
                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                    </svg>
                    Google
                  </button>
                </form>
                <p className="mt-6 text-center text-[14px] text-[#8e8e93]">
                  Already registered?{" "}
                  <button
                    type="button"
                    onClick={() => { setView("login"); setError(""); }}
                    className="text-[#0a84ff] font-medium hover:underline"
                  >
                    Sign in
                  </button>
                </p>
              </div>
            )}

            {view === "login" && (
              <div>
                <button
                  type="button"
                  onClick={() => { setView("landing"); setError(""); }}
                  className="text-[#0a84ff] text-sm font-medium mb-6 hover:underline"
                >
                  ← Back
                </button>
                <h2 className="text-2xl font-bold tracking-tight">Sign in</h2>
                <p className="mt-2 text-[#8e8e93] text-[15px]">Welcome back — enter your credentials.</p>
                <form onSubmit={handleLogin} className="mt-8 flex flex-col gap-4">
                  <label className="block">
                    <span className="auth-label">Email</span>
                    <input name="email" type="email" required className="auth-input-dark" placeholder="you@example.com" />
                  </label>
                  <label className="block">
                    <span className="auth-label">Password</span>
                    <input name="password" type="password" required className="auth-input-dark" placeholder="Your password" />
                  </label>
                  {error && <p className="text-[#ff453a] text-sm">{error}</p>}
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-xl bg-[#c9607a] text-white py-3.5 font-semibold hover:bg-[#d4748a] disabled:opacity-50 transition-colors"
                  >
                    {loading ? "Signing in…" : "Sign in"}
                  </button>
                  <div className="relative mt-2 mb-2">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-[#2c2c2e]"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                      <span className="px-2 bg-black text-[#8e8e93]">Or continue with</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleGoogleSignIn}
                    disabled={loading}
                    className="flex w-full items-center justify-center gap-3 rounded-xl bg-white text-black py-3.5 font-semibold hover:bg-gray-100 disabled:opacity-50 transition-colors"
                  >
                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                    </svg>
                    Google
                  </button>
                </form>
                <p className="mt-6 text-center text-[14px] text-[#8e8e93]">
                  No account?{" "}
                  <button
                    type="button"
                    onClick={() => { setView("register"); setError(""); }}
                    className="text-[#0a84ff] font-medium hover:underline"
                  >
                    Create one
                  </button>
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
