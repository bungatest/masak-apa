import { useEffect, useState } from 'react'

import Toast from '@/components/feedback/Toast'
import PageTransition from '@/components/layout/PageTransition'

export default function ToastDemoPage() {
  const [toast, setToast] = useState('Toast Notification siap dipakai!')

  useEffect(() => {
    if (!toast) return undefined

    const timer = window.setTimeout(() => setToast(''), 1800)
    return () => window.clearTimeout(timer)
  }, [toast])

  return (
    <PageTransition>
      <main className="flex min-h-screen items-center justify-center bg-background px-margin-mobile">
        <section className="w-full max-w-md rounded-[24px] border border-outline-variant/40 bg-surface-container-low p-md text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-white">
            <span className="material-symbols-outlined">notifications</span>
          </div>
          <h1 className="font-headline text-headline-md text-primary">Toast Notification</h1>
          <p className="mt-2 text-sm text-on-surface-variant">
            Klik tombol ini untuk melihat micro-toast seperti di halaman Kulkas.
          </p>
          <button
            onClick={() => setToast('Bahan berhasil ditambahkan!')}
            className="mt-6 rounded-full bg-primary px-6 py-3 text-sm font-bold text-white shadow-fab transition-transform active:scale-95"
          >
            Tampilkan Toast
          </button>
        </section>

        <Toast message={toast} />
      </main>
    </PageTransition>
  )
}
