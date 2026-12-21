"use client"

import { useState, useEffect } from "react"
import { supabase } from "@/lib/supabase"
import { Loader2, Lock, User, ArrowRight } from "lucide-react"

// where middleware wanted to go before sending us here; only same-site paths
function nextPath() {
  const next = new URLSearchParams(window.location.search).get("next")
  return next && /^\/(?![\/\\])/.test(next) ? next : "/"
}

export default function LoginPage() {
  const [loading, setLoading] = useState(false)
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [dark, setDark] = useState(false)

  useEffect(() => {
    if (localStorage.getItem("atlas-theme") === "dark") {
      setDark(true)
      document.documentElement.classList.add("dark")
    }
    // already logged in (e.g. the auth cookie had expired): the cookie is refreshed on load, so go straight back.
    // getUser asks the server, like middleware does, so a rejected session can't bounce us back here in a loop
    // a guest account from the free period doesn't count: middleware sends guests here, so bouncing them back would loop
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user && !user.is_anonymous) window.location.replace(nextPath())
    })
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

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    // Map username to internal email format for Supabase
    const internalEmail = `${username.toLowerCase().trim()}@atlas.com`;

    const { error: authError } = await supabase.auth.signInWithPassword({ 
      email: internalEmail, 
      password 
    })
    
    if (authError) {
      setError(authError.message)
    } else {
      // full load so middleware sees the new auth cookie (also works for PDFs)
      window.location.assign(nextPath())
    }
    setLoading(false)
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
              <Lock className="w-8 h-8 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            Welcome Back
          </h1>
          <p className="text-slate-500 dark:text-slate-400">
            Sign in to access your medical study atlas
          </p>
        </div>

        <form onSubmit={handleLogin} className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800 space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300 ml-1">Account Name</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  placeholder="Enter your account name"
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
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Sign In <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" /></>}
          </button>

          <div className="text-center text-sm text-slate-500 dark:text-slate-400">
            Don't have an account?{" "}
            <a href="/signup" className="text-blue-600 hover:underline font-medium">Create one</a>
          </div>
        </form>
      </div>
    </div>
  )
}