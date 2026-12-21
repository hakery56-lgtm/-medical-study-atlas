"use client"

import { useState, useEffect } from "react"
import { supabase } from "@/lib/supabase"
import { useRouter } from "next/navigation"
import { Loader2, Mail, Lock, Key, UserPlus, ArrowRight } from "lucide-react"

export default function SignupPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [accessCode, setAccessCode] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [dark, setDark] = useState(false)

  useEffect(() => {
    if (localStorage.getItem("atlas-theme") === "dark") {
      setDark(true)
      document.documentElement.classList.add("dark")
    }
  }, [])

  const toggleTheme = () => {
    setDark(!dark)
    if (!dark) {
      document.documentElement.classList.add("dark")
      localStorage.setItem("atlas-theme", "dark")
    } else {
      document.documentElement.classList.remove("dark")
      localStorage.setItem("atlas-theme", "light")
    }
  }

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    // 1. First verify the access code exists and is not used
    try {
      const verifyRes = await fetch("/api/verify-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: accessCode }),
      })

      const verifyResult = await verifyRes.json()
      if (!verifyRes.ok) {
        setError(verifyResult.error || "Invalid access code")
        setLoading(false)
        return
      }
    } catch (err: any) {
      setError("Verification failed. Please try again.")
      setLoading(false)
      return
    }

    // 2. Only if code is valid, create the account
    const internalEmail = `${username.toLowerCase().trim()}@atlas.com`;

    try {
      // a guest from the free period becomes the real account, so their study streak carries over
      // (email confirmation is off for this project, so the new email applies at once)
      const { data: { session: current } } = await supabase.auth.getSession()
      const { data, error: authError } = current?.user.is_anonymous
        ? await supabase.auth.updateUser({ email: internalEmail })
            .then((r) => (r.error ? r : supabase.auth.updateUser({ password })))
            .then(async (r) => ({ data: { session: (await supabase.auth.getSession()).data.session }, error: r.error }))
        : await supabase.auth.signUp({
            email: internalEmail,
            password,
          })

      if (authError) {
        const msg = authError.message.toLowerCase();
        if (msg.includes("rate limit")) {
          setError("Too many sign-up attempts. Please wait a few minutes and try again.")
        } else if (msg.includes("already registered") || msg.includes("already been registered")) {
          setError("This account name is already taken. Please choose another or sign in.")
        } else {
          setError(authError.message)
        }
        setLoading(false)
        return
      }

      const session = data.session || (await supabase.auth.getSession()).data.session;

      if (!session?.access_token) {
        setError("Account created! Please sign in to complete your access.")
        setLoading(false)
        return
      }

      // 3. Now redeem the code for the newly created account
      const response = await fetch("/api/redeem", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${session.access_token}`
        },
        body: JSON.stringify({ code: accessCode }),
      })

      const result = await response.json()
      if (!response.ok) {
        setError(`Account created, but redemption failed: ${result.error}`)
      } else {
        router.push("/")
      }
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-4 transition-colors duration-300">
      <button
        onClick={toggleTheme}
        className="absolute top-6 right-6 p-2 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm"
      >
        {dark ? "☀️" : "🌙"}
      </button>

      <div className="w-full max-w-md space-y-8">
        <div className="text-center space-y-2">
          <div className="flex justify-center mb-4">
            <div className="p-3 bg-blue-600 rounded-2xl shadow-lg shadow-blue-500/20">
              <UserPlus className="w-8 h-8 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            Join the Atlas
          </h1>
          <p className="text-slate-500 dark:text-slate-400">
            Create your account and enter your access code
          </p>
        </div>

        <form onSubmit={handleSignup} className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800 space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300 ml-1">Account Name</label>
              <div className="relative">
                <UserPlus className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  placeholder="Choose a unique account name"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300 ml-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300 ml-1">Access Code</label>
              <div className="relative">
                <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  required
                  value={accessCode}
                  onChange={(e) => setAccessCode(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  placeholder="Enter your 12-char code"
                />
              </div>
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm text-center font-medium border border-red-100 dark:border-red-800">
              {error}
            </div>
          )}

          <button
            disabled={loading}
            className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2 group active:scale-[0.98]"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Create Account <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-all" /></>}
          </button>

          <p className="text-center text-xs text-slate-500 dark:text-slate-400">
            By creating an account you agree to the{" "}
            <a href="/terms" className="text-blue-600 hover:underline">Terms and Conditions</a> and the{" "}
            <a href="/cookies" className="text-blue-600 hover:underline">Cookies Policy</a>.
          </p>

          <div className="text-center text-sm text-slate-500 dark:text-slate-400">
            Already have an account?{" "}
            <a href="/login" className="text-blue-600 hover:underline font-medium">Sign in</a>
          </div>
        </form>
      </div>
    </div>
  )
}