import { useState } from 'react'
import PageTransition from '@/components/layout/PageTransition'

const DIET_OPTIONS = [
  {
    key: 'halalOnly',
    icon: 'verified',
    label: 'Halal Only',
    desc: 'Sembunyikan resep dengan bahan non-halal.',
    color: 'bg-emerald-50 border-emerald-300 text-emerald-800',
    iconColor: 'text-emerald-600',
    selectedBg: 'bg-[#1c2b1a] border-[#1c2b1a]',
  },
  {
    key: 'vegetarian',
    icon: 'eco',
    label: 'Vegetarian',
    desc: 'Hanya tampilkan resep tanpa daging & ikan.',
    color: 'bg-green-50 border-green-300 text-green-800',
    iconColor: 'text-green-600',
    selectedBg: 'bg-[#1c2b1a] border-[#1c2b1a]',
  },
  {
    key: 'glutenFree',
    icon: 'grain',
    label: 'Bebas Gluten',
    desc: 'Hindari bahan yang mengandung gluten.',
    color: 'bg-amber-50 border-amber-300 text-amber-800',
    iconColor: 'text-amber-600',
    selectedBg: 'bg-[#1c2b1a] border-[#1c2b1a]',
  },
]

export default function DietPreferencePage() {
  const isOnboarding = localStorage.getItem('has_onboarded') !== 'true'

  const [selected, setSelected] = useState(() => {
    try {
      const stored = JSON.parse(localStorage.getItem('user_diet'))
      return stored || { halalOnly: false, vegetarian: false, glutenFree: false }
    } catch {
      return { halalOnly: false, vegetarian: false, glutenFree: false }
    }
  })

  const toggle = (key) => {
    setSelected((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  const handleContinue = () => {
    localStorage.setItem('user_diet', JSON.stringify(selected))
    if (isOnboarding) {
      window.location.href = '/tambahbahan'
    } else {
      window.location.href = '/profil'
    }
  }

  const handleSkip = () => {
    if (isOnboarding) {
      window.location.href = '/tambahbahan'
    } else {
      window.location.href = '/profil'
    }
  }

  return (
    <PageTransition>
      <div className="min-h-screen bg-surface flex flex-col">

        {/* Nav */}
        <nav className="sticky top-0 z-50 border-b border-secondary/10 bg-surface/80 backdrop-blur-md shrink-0">
          <div className="max-w-7xl mx-auto px-margin-mobile md:px-margin-desktop">
            <div className="flex justify-between items-center h-16 md:h-20">
              <div className="flex items-center gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-white">
                  <span className="material-symbols-outlined text-[20px]">restaurant</span>
                </span>
                <span className="font-headline text-xl font-bold text-primary">MasakApa</span>
              </div>
              {isOnboarding && (
                <div className="flex items-center gap-2 bg-secondary-container/50 px-3 py-1.5 rounded-full text-xs font-bold font-label text-[#3D2E1A]">
                  <span>Langkah 1 dari 2</span>
                </div>
              )}
            </div>
          </div>
        </nav>

        {/* Content */}
        <main className="flex-1 flex items-center justify-center px-margin-mobile py-10 md:px-margin-desktop">
          <div className="w-full max-w-xl">

            {/* Header */}
            <div className="text-center mb-10 relative">
              <div className="absolute -top-4 -right-4 w-24 h-24 bg-secondary-container/20 rounded-full blur-2xl pointer-events-none" />
              <div className="w-20 h-20 bg-primary-container/10 rounded-full mx-auto mb-5 flex items-center justify-center">
                <span className="material-symbols-outlined fill text-primary text-[40px]">restaurant</span>
              </div>
              <h1 className="font-headline text-2xl md:text-3xl font-bold text-primary mb-2">
                Preferensi Diet
              </h1>
              <p className="text-on-surface-variant text-sm leading-relaxed max-w-sm mx-auto">
                Pilih preferensi dietmu agar kami bisa merekomendasikan resep yang paling tepat.
              </p>
            </div>

            {/* Cards */}
            <div className="space-y-3 mb-8">
              {DIET_OPTIONS.map((opt) => {
                const isSelected = selected[opt.key]
                return (
                  <button
                    key={opt.key}
                    onClick={() => toggle(opt.key)}
                    className={[
                      'w-full flex items-center gap-4 p-5 rounded-[20px] border-2 transition-all duration-200 text-left group',
                      isSelected
                        ? 'bg-[#1c2b1a] border-[#1c2b1a] shadow-[0_8px_24px_rgba(28,43,26,0.25)]'
                        : 'bg-surface-bright border-outline-variant/40 hover:border-secondary/40 hover:shadow-sm',
                    ].join(' ')}
                  >
                    <div className={[
                      'w-12 h-12 rounded-full flex items-center justify-center shrink-0 transition-all',
                      isSelected ? 'bg-white/15' : 'bg-surface-container',
                    ].join(' ')}>
                      <span className={[
                        'material-symbols-outlined text-[24px] transition-all',
                        isSelected ? 'fill text-white' : opt.iconColor,
                      ].join(' ')}
                        style={{ fontVariationSettings: isSelected ? "'FILL' 1" : "'FILL' 0" }}
                      >
                        {opt.icon}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className={['font-headline font-bold text-lg', isSelected ? 'text-white' : 'text-primary'].join(' ')}>
                        {opt.label}
                      </h3>
                      <p className={['text-xs leading-relaxed', isSelected ? 'text-white/70' : 'text-on-surface-variant'].join(' ')}>
                        {opt.desc}
                      </p>
                    </div>
                    <span className={[
                      'material-symbols-outlined text-[22px] shrink-0 transition-all',
                      isSelected ? 'fill text-white' : 'text-outline-variant',
                    ].join(' ')}
                      style={{ fontVariationSettings: isSelected ? "'FILL' 1" : "'FILL' 0" }}
                    >
                      check_circle
                    </span>
                  </button>
                )
              })}
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-3">
              <button
                onClick={handleContinue}
                className="w-full bg-primary text-white font-bold font-label py-4 rounded-full flex items-center justify-center gap-2 hover:bg-primary/90 active:scale-95 transition-all shadow-md"
              >
                <span>{isOnboarding ? 'Lanjut ke Isi Kulkas' : 'Simpan Preferensi'}</span>
                <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
              </button>
              {isOnboarding && (
                <button
                  onClick={handleSkip}
                  className="w-full text-on-surface-variant text-sm font-label hover:text-primary transition-colors py-2"
                >
                  Lewati langkah ini
                </button>
              )}
            </div>
          </div>
        </main>
      </div>
    </PageTransition>
  )
}
