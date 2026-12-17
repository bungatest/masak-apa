import { useEffect, useState } from 'react'
import PageTransition from '@/components/layout/PageTransition'
import AppNavigation from '@/components/layout/AppNavigation'
import Toast from '@/components/feedback/Toast'

const interestOptions = [
  { id: 'rumahan', label: 'Masakan Rumahan', icon: 'home_work' },
  { id: 'jajanan', label: 'Jajanan Pasar', icon: 'storefront' },
  { id: 'lauk', label: 'Lauk Pauk', icon: 'set_meal' },
  { id: 'sambal', label: 'Sambal Nusantara', icon: 'local_fire_department' },
  { id: 'sayur', label: 'Sayur Mayur', icon: 'eco' },
]

export default function InterestsPage() {
  const [selectedInterests, setSelectedInterests] = useState([])
  const [hasOnboarded, setHasOnboarded] = useState(false)
  const [toast, setToast] = useState('')

  useEffect(() => {
    const onboardedStatus = localStorage.getItem('has_onboarded') === 'true'
    setHasOnboarded(onboardedStatus)

    try {
      const saved = JSON.parse(localStorage.getItem('user_interests'))
      if (Array.isArray(saved)) {
        setSelectedInterests(saved)
      }
    } catch (e) {
      console.error('Failed to load interests from localStorage:', e)
    }
  }, [])

  useEffect(() => {
    if (!toast) return undefined
    const timer = setTimeout(() => setToast(''), 1800)
    return () => clearTimeout(timer)
  }, [toast])

  const toggleInterest = (id) => {
    setSelectedInterests((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  const handleSave = () => {
    localStorage.setItem('user_interests', JSON.stringify(selectedInterests))
    
    if (!hasOnboarded) {
      // Continue onboarding -> Go to profile (step 2)
      window.location.href = '/profil'
    } else {
      setToast('Preferensi profil berhasil disimpan!')
      setTimeout(() => {
        window.location.href = '/'
      }, 1700)
    }
  }

  return (
    <PageTransition>
      <div className="min-h-screen bg-surface pb-32 text-on-surface md:pb-8 flex flex-col">
        {hasOnboarded ? (
          <AppNavigation active="profil" />
        ) : (
          <nav className="sticky top-0 z-50 border-b border-secondary/10 bg-surface/80 backdrop-blur-md shrink-0">
            <div className="max-w-7xl mx-auto px-margin-mobile md:px-margin-desktop">
              <div className="flex justify-between items-center h-16 md:h-20">
                <div className="flex items-center gap-2">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-white">
                    <span className="material-symbols-outlined text-[20px]">restaurant</span>
                  </span>
                  <span className="font-headline text-xl font-bold text-primary">MasakApa</span>
                </div>
                <div className="flex items-center gap-2 bg-secondary-container/50 px-3 py-1.5 rounded-full text-xs font-bold font-label text-[#3D2E1A]">
                  <span>Langkah 1 dari 3</span>
                </div>
              </div>
            </div>
          </nav>
        )}

        <main className="flex-1 flex flex-col items-center justify-center p-margin-mobile md:p-margin-desktop w-full max-w-7xl mx-auto mt-6">
          <div className="w-full max-w-2xl bg-surface-bright rounded-[24px] shadow-[0_8px_24px_rgba(28,20,9,0.04)] border-[1.5px] border-tertiary-container/10 p-6 md:p-10 relative overflow-hidden">
            {/* Decorative organic shape */}
            <div className="absolute -top-12 -right-12 w-32 h-32 bg-secondary-container/30 rounded-full blur-2xl pointer-events-none"></div>

            <header className="text-center mb-8 relative z-10">
              <div className="w-20 h-20 bg-surface-container rounded-full mx-auto mb-4 border-2 border-outline-variant/30 flex items-center justify-center overflow-hidden">
                <span className="material-symbols-outlined text-[40px] text-on-surface-variant">person</span>
              </div>
              <h1 className="font-headline text-2xl md:text-3xl font-bold text-primary mb-2">Preferensi Memasak</h1>
              <p className="font-body text-sm md:text-base text-on-surface-variant">
                Sesuaikan minat agar kami merekomendasikan resep yang tepat untuk Anda.
              </p>
            </header>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8 relative z-10">
              {interestOptions.map((opt) => {
                const isSelected = selectedInterests.includes(opt.id)

                return (
                  <button
                    key={opt.id}
                    onClick={() => toggleInterest(opt.id)}
                    className={[
                      'group bg-surface-container border-[1.5px] rounded-[16px] p-4 flex flex-col items-center text-center outline-none transition-all duration-200',
                      isSelected
                        ? 'bg-secondary-container border-tertiary-container shadow-md -translate-y-0.5'
                        : 'border-transparent hover:bg-surface-container-high',
                    ].join(' ')}
                  >
                    <div
                      className={[
                        'w-12 h-12 rounded-full flex items-center justify-center mb-2 shadow-sm border transition-colors',
                        isSelected
                          ? 'bg-tertiary-container text-white border-transparent'
                          : 'bg-surface text-secondary border-secondary/10',
                      ].join(' ')}
                    >
                      <span
                        className="material-symbols-outlined"
                        style={{ fontVariationSettings: isSelected ? "'FILL' 1" : "'FILL' 0" }}
                      >
                        {opt.icon}
                      </span>
                    </div>
                    <span className="font-bold font-label text-sm text-on-surface">{opt.label}</span>
                  </button>
                )
              })}
            </div>

            <div className="flex justify-center relative z-10 pt-4 border-t-[1.5px] border-outline-variant/30">
              <button
                onClick={handleSave}
                className="bg-primary text-white font-bold font-label py-3 px-8 rounded-full hover:bg-primary/90 active:scale-95 transition-all w-full md:w-auto flex items-center justify-center gap-2"
              >
                {hasOnboarded ? 'Simpan Perubahan' : 'Lanjut ke Preferensi Diet'}
              </button>
            </div>
          </div>
        </main>

        <Toast message={toast} />
      </div>
    </PageTransition>
  )
}
