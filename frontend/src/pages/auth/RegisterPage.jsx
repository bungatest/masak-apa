import { useState } from 'react'
import PageTransition from '@/components/layout/PageTransition'

function PasswordStrength({ password }) {
  const checks = [
    { label: 'Min. 8 karakter', pass: password.length >= 8 },
    { label: 'Huruf besar', pass: /[A-Z]/.test(password) },
    { label: 'Angka', pass: /[0-9]/.test(password) },
  ]
  const score = checks.filter((c) => c.pass).length
  const barColor = score === 0 ? 'bg-outline-variant' : score === 1 ? 'bg-red-400' : score === 2 ? 'bg-amber-400' : 'bg-emerald-500'
  const label = score === 0 ? '' : score === 1 ? 'Lemah' : score === 2 ? 'Sedang' : 'Kuat'

  if (!password) return null
  return (
    <div className="mt-2 space-y-2">
      <div className="flex gap-1.5 h-1.5">
        {[1, 2, 3].map((s) => (
          <div key={s} className={['flex-1 rounded-full transition-all', s <= score ? barColor : 'bg-outline-variant/40'].join(' ')} />
        ))}
      </div>
      <div className="flex items-center justify-between">
        <div className="flex gap-3">
          {checks.map((c) => (
            <span key={c.label} className={['text-[10px] flex items-center gap-0.5', c.pass ? 'text-emerald-600' : 'text-on-surface-variant'].join(' ')}>
              <span className="material-symbols-outlined text-[12px]" style={{ fontVariationSettings: c.pass ? "'FILL' 1" : "'FILL' 0" }}>
                {c.pass ? 'check_circle' : 'radio_button_unchecked'}
              </span>
              {c.label}
            </span>
          ))}
        </div>
        <span className={['text-[10px] font-bold', score === 3 ? 'text-emerald-600' : score === 2 ? 'text-amber-600' : 'text-red-600'].join(' ')}>{label}</span>
      </div>
    </div>
  )
}

export default function RegisterPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleRegister = (e) => {
    e.preventDefault()
    setError('')

    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      setError('Semua kolom wajib diisi.')
      return
    }
    if (!/\S+@\S+\.\S+/.test(email)) {
      setError('Format email tidak valid.')
      return
    }
    if (password.length < 8) {
      setError('Kata sandi minimal 8 karakter.')
      return
    }
    if (password !== confirmPassword) {
      setError('Konfirmasi kata sandi tidak cocok.')
      return
    }

    setLoading(true)

    setTimeout(() => {
      const users = JSON.parse(localStorage.getItem('registered_users') || '[]')
      if (users.find((u) => u.email === email)) {
        setError('Email ini sudah terdaftar. Silakan masuk.')
        setLoading(false)
        return
      }

      users.push({ name: name.trim(), email, password })
      localStorage.setItem('registered_users', JSON.stringify(users))

      // Auto-login after register
      localStorage.setItem('is_logged_in', 'true')
      localStorage.setItem('user_name', name.trim())
      localStorage.setItem('user_email', email)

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
          <div className="flex flex-col items-center mb-8">
            <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center mb-4 shadow-[0_8px_24px_rgba(28,43,26,0.3)]">
              <span className="material-symbols-outlined fill text-white text-[36px]">restaurant</span>
            </div>
            <h1 className="font-headline text-3xl font-bold text-primary">MasakApa</h1>
            <p className="text-on-surface-variant text-sm mt-1">Buat akun dapurmu sekarang</p>
          </div>

          {/* Card */}
          <div className="bg-surface-bright rounded-[28px] p-7 md:p-10 shadow-[0_8px_40px_rgba(28,20,9,0.08)] border border-outline-variant/20">
            <h2 className="font-headline text-2xl font-bold text-primary mb-6">Buat Akun</h2>

            {error && (
              <div className="mb-4 flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">
                <span className="material-symbols-outlined fill text-[16px] text-red-500">error</span>
                {error}
              </div>
            )}

            <form onSubmit={handleRegister} className="space-y-4" noValidate>
              {/* Name */}
              <div>
                <label htmlFor="reg-name" className="block text-sm font-bold font-label text-primary mb-2">
                  Nama Lengkap
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-[20px] text-outline">person</span>
                  <input
                    id="reg-name"
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Masukkan nama lengkapmu"
                    className="block w-full pl-11 pr-4 py-3.5 bg-surface border-[1.5px] border-outline-variant/60 rounded-xl placeholder-outline focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all text-sm"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label htmlFor="reg-email" className="block text-sm font-bold font-label text-primary mb-2">
                  Alamat Email
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-[20px] text-outline">mail</span>
                  <input
                    id="reg-email"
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
                <label htmlFor="reg-password" className="block text-sm font-bold font-label text-primary mb-2">
                  Kata Sandi
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-[20px] text-outline">lock</span>
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min. 8 karakter"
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
                <PasswordStrength password={password} />
              </div>

              {/* Confirm Password */}
              <div>
                <label htmlFor="reg-confirm" className="block text-sm font-bold font-label text-primary mb-2">
                  Konfirmasi Kata Sandi
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-[20px] text-outline">lock_reset</span>
                  <input
                    id="reg-confirm"
                    type={showConfirm ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Ulangi kata sandi"
                    className={[
                      'block w-full pl-11 pr-12 py-3.5 bg-surface border-[1.5px] rounded-xl placeholder-outline focus:outline-none focus:ring-1 transition-all text-sm',
                      confirmPassword && confirmPassword !== password
                        ? 'border-red-400 focus:border-red-400 focus:ring-red-400'
                        : 'border-outline-variant/60 focus:border-primary focus:ring-primary',
                    ].join(' ')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm(!showConfirm)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-outline hover:text-primary transition-colors"
                  >
                    <span className="material-symbols-outlined text-[20px]">{showConfirm ? 'visibility_off' : 'visibility'}</span>
                  </button>
                </div>
                {confirmPassword && confirmPassword !== password && (
                  <p className="text-xs text-red-500 mt-1.5 flex items-center gap-1">
                    <span className="material-symbols-outlined text-[13px]">error</span>
                    Kata sandi tidak cocok
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-primary text-white font-bold font-label py-4 rounded-full hover:bg-primary/90 active:scale-95 transition-all shadow-md flex items-center justify-center gap-2 mt-2 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Membuat akun...
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-[20px]">person_add</span>
                    Buat Akun
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Login link */}
          <p className="text-center mt-6 text-sm text-on-surface-variant">
            Sudah punya akun?{' '}
            <a href="/login" className="text-primary font-bold hover:underline">
              Masuk
            </a>
          </p>
        </div>
      </div>
    </PageTransition>
  )
}
