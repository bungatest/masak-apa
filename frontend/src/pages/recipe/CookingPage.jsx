import { useEffect, useState, useCallback, useRef } from 'react'
import PageTransition from '@/components/layout/PageTransition'

const FONT_SIZES = ['Kecil', 'Sedang', 'Besar', 'Ekstra Besar']
const TEXT_CLASSES = ['text-lg', 'text-xl', 'text-2xl', 'text-3xl']

export default function CookingPage() {
  const [stepIndex, setStepIndex] = useState(0)
  const [wakeLockActive, setWakeLockActive] = useState(false)
  const [isWakeLockSupported, setIsWakeLockSupported] = useState(false)
  const [checkedItems, setCheckedItems] = useState({})
  
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [fontSizeIdx, setFontSizeIdx] = useState(1)
  const [volume, setVolume] = useState(80)

  const [recipe, setRecipe] = useState(null)
  const [steps, setSteps] = useState([])
  const [loading, setLoading] = useState(true)

  const wakeLockRef = useRef(null)

  useEffect(() => {
    if ('wakeLock' in navigator) {
      setIsWakeLockSupported(true)
    }

    const fetchRecipe = async () => {
      try {
        const searchParams = new URLSearchParams(window.location.search)
        const id = parseInt(searchParams.get('id') || '1', 10)
        const { getRecipeDetail } = await import('@/services/api')
        const data = await getRecipeDetail(id, 1)
        if (data) {
          setRecipe({
            id: data.recipe_id,
            name: data.recipe_name,
            img: data.image_url || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80',
          })
          
          const formattedSteps = data.steps.map((stepStr, idx) => ({
            title: `Langkah ${idx + 1}`,
            instruction: stepStr,
            ingredients: idx === 0 && data.ingredients ? data.ingredients : []
          }))
          setSteps(formattedSteps)
        }
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    fetchRecipe()
  }, [])

  const requestWakeLock = useCallback(async () => {
    try {
      const lock = await navigator.wakeLock.request('screen')
      setWakeLock(lock)
      setWakeLockActive(true)
      
      lock.addEventListener('release', () => {
        setWakeLockActive(false)
      })
    } catch (err) {
      console.log('Wake Lock gagal:', err)
      setWakeLockActive(false)
    }
  }, [])

  const releaseWakeLock = useCallback(() => {
    if (wakeLock) {
      wakeLock.release()
      setWakeLock(null)
      setWakeLockActive(false)
    }
  }, [wakeLock])

  // Auto-release pas keluar halaman
  useEffect(() => {
    return () => {
      if (wakeLock) {
        wakeLock.release()
      }
    }
  }, [wakeLock])
  // =====================

  const currentStep = steps[stepIndex]
  const isFirst = stepIndex === 0
  const isLast = stepIndex === steps.length - 1
  const progress = steps.length > 1 ? Math.round((stepIndex / (steps.length - 1)) * 100) : (isLast ? 100 : 0)

  useEffect(() => {
    setCheckedItems({})
  }, [stepIndex])

  const toggleItem = (name) => {
    setCheckedItems((prev) => ({ ...prev, [name]: !prev[name] }))
  }

  const saveRatingAndExit = (rating) => {
    try {
      const stored = JSON.parse(localStorage.getItem('user_reviews') || '[]')
      const idx = stored.findIndex((r) => r.recipeId === recipe.id)
      const entry = { recipeId: recipe.id, recipeName: recipe.name, rating, date: new Date().toISOString() }
      if (idx > -1) stored[idx] = entry
      else stored.push(entry)
      localStorage.setItem('user_reviews', JSON.stringify(stored))
    } catch (e) { console.error(e) }
    window.location.href = '/'
  }

  const exitCooking = () => {
    window.history.back()
  }

  return (
    <PageTransition>
      <div className="bg-[#FDFAF5] text-on-surface font-body min-h-screen flex flex-col antialiased">

        {/* Header */}
        <header className="flex items-center justify-between px-margin-mobile md:px-margin-desktop h-20 w-full border-b-[1.5px] border-secondary/15 bg-[#FDFAF5] z-50 sticky top-0 shrink-0">
          <div className="flex items-center gap-4">
            <button
              onClick={exitCooking}
              aria-label="Keluar Mode Memasak"
              className="w-12 h-12 flex items-center justify-center rounded-full hover:bg-surface-container-low transition-colors active:scale-95"
            >
              <span className="material-symbols-outlined text-[28px] text-primary">close</span>
            </button>
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-white shrink-0">
                <span className="material-symbols-outlined text-[18px]">restaurant</span>
              </span>
              <div>
                <h1 className="font-headline text-base text-primary leading-tight font-bold">{recipe.name}</h1>

              </div>
            </div>
          </div>
          {/* ===== WAKE LOCK TOGGLE ===== */}
            {isWakeLockSupported && (
              <button
                onClick={wakeLockActive ? releaseWakeLock : requestWakeLock}
                aria-label={wakeLockActive ? 'Matikan Wake Lock' : 'Aktifkan Wake Lock'}
                className={`flex items-center justify-center w-12 h-12 rounded-full transition-all active:scale-95 ${
                  wakeLockActive 
                    ? 'bg-primary text-white' 
                    : 'hover:bg-surface-container-low text-on-surface-variant'
                }`}
              >
                <span className="material-symbols-outlined">
                  {wakeLockActive ? 'keep_public' : 'keep_off'}
                </span>
              </button>
            )}
        </header>

        {/* Progress Bar */}
        <div className="w-full bg-[#F0EBE0] h-2">
          <div
            className="bg-[#1C2B1A] h-2 transition-all duration-500 ease-in-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Main Content */}
        <main className="flex-1 flex flex-col w-full max-w-[1280px] mx-auto overflow-hidden relative">
          <div className="flex-1 flex flex-col md:flex-row p-margin-mobile md:p-margin-desktop gap-lg md:gap-xl overflow-y-auto">

            {/* Left Column: Step Content */}
            <section className="flex-1 flex flex-col justify-center max-w-3xl mx-auto md:mx-0 w-full">
              <div className="mb-sm text-on-surface-variant flex items-center gap-2">
                <span className="font-label text-xs tracking-wider uppercase text-secondary font-bold">
                  Langkah {stepIndex + 1} dari {steps.length}
                </span>
              </div>
              <h3 className="font-headline text-2xl text-secondary mb-2 font-bold">{currentStep.title}</h3>
              <h2 className={['font-headline text-primary mb-lg leading-tight min-h-[140px] font-bold transition-all', FONT_SIZE_CLASSES[fontSizeIdx]].join(' ')}>
                {currentStep.instruction}
              </h2>
            </section>

            {/* Right Column: Ingredients Sidebar */}
            <aside className="w-full md:w-80 shrink-0 flex flex-col">
              <div className="bg-[#F0EBE0] rounded-[14px] border-[1.5px] border-[#3D2E1A]/15 p-md h-full flex flex-col">
                <h3 className="font-headline text-base text-primary mb-sm flex items-center gap-2 font-bold">
                  <span className="material-symbols-outlined">kitchen</span>
                  Bahan disiapkan
                </h3>
                {currentStep.ingredients.length === 0 ? (
                  <p className="text-sm text-on-surface-variant italic">Tidak ada bahan khusus untuk langkah ini.</p>
                ) : (
                  <ul className="space-y-sm font-body text-sm text-on-surface-variant flex-1 overflow-y-auto">
                    {currentStep.ingredients.map((ing) => {
                      const checked = !!checkedItems[ing.name]
                      return (
                        <li
                          key={ing.name}
                          onClick={() => toggleItem(ing.name)}
                          className="flex items-start gap-3 cursor-pointer group"
                        >
                          <span
                            className={['material-symbols-outlined text-[20px] mt-0.5 transition-colors', checked ? 'text-[#1C2B1A] fill' : 'text-outline-variant'].join(' ')}
                            style={{ fontVariationSettings: checked ? "'FILL' 1" : "'FILL' 0" }}
                          >
                            check_circle
                          </span>
                          <div className={['transition-all', checked ? 'line-through opacity-60' : ''].join(' ')}>
                            <p className="font-bold text-primary">{ing.name}</p>
                            <p className="text-xs">{ing.qty}</p>
                          </div>
                        </li>
                      )
                    })}
                  </ul>
                )}
                <div className="mt-4 pt-4 border-t border-secondary/20 text-xs text-secondary/80 italic">
                  Tips: Tap bahan di atas setelah Anda menyiapkannya agar tidak lupa!
                </div>
              </div>
            </aside>
          </div>

          {/* Bottom Action Bar */}
          <footer className="p-margin-mobile md:p-margin-desktop border-t-[1.5px] border-secondary/15 bg-[#FDFAF5] shrink-0">
            {isLast ? (
              <RatingFinish recipe={recipe} onRate={saveRatingAndExit} onSkip={() => { window.location.href = '/' }} />
            ) : (
              <div className="flex items-center justify-between max-w-4xl mx-auto gap-4">
                <button
                  onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                  disabled={isFirst}
                  className="border-[1.5px] border-[#3D2E1A] text-[#3D2E1A] rounded-[28px] font-label font-bold px-8 py-4 flex items-center justify-center gap-2 min-w-[140px] active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#3D2E1A]/5"
                >
                  <span className="material-symbols-outlined">arrow_back</span>
                  Sebelumnya
                </button>
                <button
                  onClick={() => setStepIndex((i) => Math.min(steps.length - 1, i + 1))}
                  className="bg-[#1C2B1A] text-white rounded-[28px] font-label font-bold px-10 py-4 flex items-center justify-center gap-2 flex-1 max-w-[280px] active:scale-95 shadow-[0_8px_24px_rgba(28,20,9,0.08)] hover:bg-[#2a4128] transition-all"
                >
                  Selanjutnya
                  <span className="material-symbols-outlined">arrow_forward</span>
                </button>
              </div>
            )}
          </footer>
        </main>

        {/* Settings Modal */}
        {settingsOpen && (
          <div className="fixed inset-0 z-[100] bg-primary/80 backdrop-blur-sm flex items-end justify-center md:items-center">
            <div className="absolute inset-0" onClick={() => setSettingsOpen(false)} />
            <div className="bg-surface-bright w-full md:max-w-md md:rounded-[28px] rounded-t-[28px] p-6 shadow-2xl relative z-10 flex flex-col max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-6 shrink-0">
                <h2 className="font-headline text-xl font-bold text-primary flex items-center gap-2">
                  <span className="material-symbols-outlined">settings</span> Pengaturan Memasak
                </h2>
                {/* WAKE LOCK TOGGLE */}
                  {isWakeLockSupported && (
                    <button
                      onClick={wakeLockActive ? releaseWakeLock : requestWakeLock}
                      aria-label={wakeLockActive ? 'Matikan Wake Lock' : 'Aktifkan Wake Lock'}
                      className={`flex items-center justify-center w-12 h-12 rounded-full transition-all active:scale-95 ${
                        wakeLockActive 
                          ? 'bg-primary text-white' 
                          : 'hover:bg-surface-container-low text-on-surface-variant'
                      }`}
                    >
                      <span className="material-symbols-outlined">
                        {wakeLockActive ? 'keep_public' : 'keep_off'}
                      </span>
                    </button>
                  )}
              </div>
              <div className="space-y-6">
                {/* Text Size */}
                <div>
                  <h3 className="font-bold text-primary font-label mb-3">Ukuran Teks Instruksi</h3>
                  <div className="flex items-center gap-4 bg-surface-container-lowest p-3 rounded-xl border border-outline-variant/30">
                    <button onClick={() => setFontSizeIdx((i) => Math.max(0, i - 1))} className="w-10 h-10 rounded-full bg-surface-container hover:bg-surface-container-high flex items-center justify-center active:scale-95 transition-all text-on-surface-variant">
                      <span className="material-symbols-outlined text-[20px]">text_decrease</span>
                    </button>
                    <div className="flex-1 text-center font-bold text-primary font-label">{FONT_SIZES[fontSizeIdx]}</div>
                    <button onClick={() => setFontSizeIdx((i) => Math.min(FONT_SIZES.length - 1, i + 1))} className="w-10 h-10 rounded-full bg-surface-container hover:bg-surface-container-high flex items-center justify-center active:scale-95 transition-all text-on-surface-variant">
                      <span className="material-symbols-outlined text-[20px]">text_increase</span>
                    </button>
                  </div>
                </div>
                {/* Volume */}
                <div>
                  <h3 className="font-bold text-primary font-label mb-3">Volume Timer & Alert</h3>
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-outline">volume_down</span>
                    <input type="range" min="0" max="100" value={volume} onChange={(e) => setVolume(e.target.value)} className="w-full h-2 bg-surface-container-high rounded-lg appearance-none cursor-pointer accent-primary" />
                    <span className="material-symbols-outlined text-outline">volume_up</span>
                  </div>
                  <p className="text-xs text-on-surface-variant mt-2">{volume}%</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </PageTransition>
  )
}

function RatingFinish({ recipe, onSkip }) {
  return (
    <div className="max-w-4xl mx-auto text-center space-y-4">
      <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-2">
        <span className="material-symbols-outlined text-primary text-[36px] fill">check_circle</span>
      </div>
      <h2 className="font-headline text-2xl font-bold text-primary">Selamat! Masakan selesai 🎉</h2>
      <p className="text-sm text-on-surface-variant"><strong>{recipe.name}</strong> siap disajikan.</p>
      <div className="flex justify-center pt-2">
        <button onClick={onSkip} className="bg-primary text-white rounded-md font-label font-bold px-8 py-3 hover:bg-primary/90 active:scale-95 transition-all">
          Kembali ke Beranda
        </button>
      </div>
    </div>
  )
}
