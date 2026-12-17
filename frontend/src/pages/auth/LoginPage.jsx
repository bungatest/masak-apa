import { useState } from 'react'
import PageTransition from '@/components/layout/PageTransition'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = (e) => {
    e.preventDefault()
    setError('')

    if (!email || !password) {
      setError('Email dan kata sandi tidak boleh kosong.')
      return
    }

    setLoading(true)

    // Simulate auth — check localStorage for registered user
    setTimeout(() => {
      const users = JSON.parse(localStorage.getItem('registered_users') || '[]')
      const user = users.find((u) => u.email === email && u.password === password)

      if (!user) {
        setError('Email atau kata sandi salah. Coba lagi.')
        setLoading(false)
        return
      }

      // Set session
      localStorage.setItem('is_logged_in', 'true')
      localStorage.setItem('user_name', user.name)
      localStorage.setItem('user_email', user.email)

      const hasOnboarded = localStorage.getItem('has_onboarded') === 'true'
      window.location.href = hasOnboarded ? '/' : '/diet'
    }, 800)
  }

  return (
    <PageTransition>
      <div className="min-h-screen bg-surface flex flex-col items-center justify-center px-margin-mobile py-12">
        {/* Decorative blobs */}
        <div className="pointer-events-none fixed top-[-60px] right-[-60px] w-64 h-64 bg-secondary-container/20 rounded-full blur-3xl" />
        <div className="pointer-events-none fixed bottom-[-40px] left-[-40px] w-48 h-48 bg-primary/5 rounded-full blur-3xl" />

        <div className="w-full max-w-md relative z-10">

          {/* Logo */}
          <div className="flex flex-col items-center mb-10">
            <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center mb-4 shadow-[0_8px_24px_rgba(28,43,26,0.3)]">
              <span className="material-symbols-outlined fill text-white text-[36px]">restaurant</span>
            </div>
            <h1 className="font-headline text-3xl font-bold text-primary">MasakApa</h1>
            <p className="text-on-surface-variant text-sm mt-1">Masuk ke akun dapurmu</p>
          </div>

          {/* Card */}
          <div className="bg-surface-bright rounded-[28px] p-7 md:p-10 shadow-[0_8px_40px_rgba(28,20,9,0.08)] border border-outline-variant/20">
            <h2 className="font-headline text-2xl font-bold text-primary mb-6">Masuk</h2>

            {error && (
              <div className="mb-4 flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">
                <span className="material-symbols-outlined fill text-[16px] text-red-500">error</span>
                {error}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4" noValidate>
              {/* Email */}
              <div>
                <label htmlFor="login-email" className="block text-sm font-bold font-label text-primary mb-2">
                  Alamat Email
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-[20px] text-outline">mail</span>
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className="block w-full pl-11 pr-4 py-3.5 bg-surface border-[1.5px] border-outline-variant/60 rounded-xl placeholder-outline focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all text-sm"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label htmlFor="login-password" className="block text-sm font-bold font-label text-primary mb-2">
                  Kata Sandi
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-[20px] text-outline">lock</span>
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan kata sandi"
                    className="block w-full pl-11 pr-12 py-3.5 bg-surface border-[1.5px] border-outline-variant/60 rounded-xl placeholder-outline focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-outline hover:text-primary transition-colors"
                  >
                    <span className="material-symbols-outlined text-[20px]">{showPassword ? 'visibility_off' : 'visibility'}</span>
                  </button>
                </div>
              </div>

              <div className="flex justify-end">
                <button type="button" className="text-xs text-primary font-bold hover:underline">
                  Lupa kata sandi?
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-primary text-white font-bold font-label py-4 rounded-full hover:bg-primary/90 active:scale-95 transition-all shadow-md flex items-center justify-center gap-2 mt-2 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Masuk...
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-[20px]">login</span>
                    Masuk
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Register link */}
          <p className="text-center mt-6 text-sm text-on-surface-variant">
            Belum punya akun?{' '}
            <a href="/register" className="text-primary font-bold hover:underline">
              Buat Akun
            </a>
          </p>
        </div>
      </div>
    </PageTransition>
  )
}
