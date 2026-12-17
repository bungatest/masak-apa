import { useState, useEffect, useCallback } from 'react'
import { X, AlertTriangle } from 'lucide-react'


import AppNavigation from '@/components/layout/AppNavigation'
import PageTransition from '@/components/layout/PageTransition'
import RecipeDetailTabs from '@/components/ui/RecipeDetailTabs'
import RecipeInfo from '@/components/ui/RecipeInfo'
import RecipeIngredients from '@/components/ui/RecipeIngredients'
import RecipeSteps from '@/components/ui/RecipeSteps'

export default function RecipeDetailPage() {
  const [activeTab, setActiveTab] = useState('info')
  const [recipe, setRecipe] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // ===== DIETARY CONFLICT STATE =====
  const [showConflictModal, setShowConflictModal] = useState(false)
  const [conflicts, setConflicts] = useState([])
  const [hasConflict, setHasConflict] = useState(false)

  // ===== WAKE LOCK =====
  const [wakeLock, setWakeLock] = useState(null)
  const [wakeLockActive, setWakeLockActive] = useState(false)
  const [isWakeLockSupported, setIsWakeLockSupported] = useState(false)

  useEffect(() => {
    setIsWakeLockSupported('wakeLock' in navigator)
  }, [])

  const requestWakeLock = useCallback(async () => {
    try {
      const lock = await navigator.wakeLock.request('screen')
      setWakeLock(lock)
      setWakeLockActive(true)
      lock.addEventListener('release', () => setWakeLockActive(false))
    } catch (err) {
      console.log('Wake Lock gagal:', err)
    }
  }, [])

  const releaseWakeLock = useCallback(() => {
    if (wakeLock) {
      wakeLock.release()
      setWakeLock(null)
      setWakeLockActive(false)
    }
  }, [wakeLock])

  useEffect(() => {
    return () => {
      if (wakeLock) wakeLock.release()
    }
  }, [wakeLock])
  // =====================

  // Fetch recipe detail from database API
  useEffect(() => {
    const params = new URLSearchParams(window.location.search || window.location.hash.split('?')[1])
    const recipeId = params.get('id')
    
    if (!recipeId) {
      setError('ID Resep tidak ditemukan')
      setLoading(false)
      return
    }
    
    const fetchDetail = async () => {
      try {
        setLoading(true)
        const { getRecipeDetail } = await import('@/services/api')
        const data = await getRecipeDetail(recipeId, 1) // default to user ID 1
        if (data) {
          setRecipe(data)
          if (data.hasConflict) {
            setConflicts(data.conflicts || [])
            setHasConflict(true)
            setShowConflictModal(true)
          }
        } else {
          setError('Resep tidak ditemukan')
        }
      } catch (err) {
        console.error('Failed to fetch recipe detail:', err)
        setError('Gagal memuat resep dari server')
      } finally {
        setLoading(false)
      }
    }
    
    fetchDetail()
  }, [])

  if (loading) {
    return (
      <div className="flex h-screen flex-col items-center justify-center bg-surface font-headline text-primary">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-[#1c2b1a]/10 border-l-[#1c2b1a]" />
          <h2 className="text-xl font-bold">Menyiapkan Resep...</h2>
        </div>
      </div>
    )
  }

  if (error || !recipe) {
    return (
      <div className="flex h-screen flex-col items-center justify-center bg-surface font-headline text-error p-margin-mobile">
        <div className="text-center">
          <h2 className="text-xl font-bold mb-4">{error || 'Resep tidak ditemukan'}</h2>
          <a href="/" className="rounded-full bg-primary px-6 py-2 text-white hover:bg-primary/95 text-body-md font-semibold">
            Kembali ke Beranda
          </a>
        </div>
      </div>
    )
  }

  return (
    <PageTransition>
      <div className="min-h-screen bg-surface pb-32 text-on-surface md:pb-8">
        <AppNavigation />
        <main className="mx-auto max-w-[720px] px-margin-mobile py-lg">
          {/* ===== WAKE LOCK TOGGLE ===== */}
            {isWakeLockSupported && (
              <div className="flex justify-end mb-4">
                <button
                  onClick={wakeLockActive ? releaseWakeLock : requestWakeLock}
                  className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium active:scale-95 ${
                    wakeLockActive 
                      ? 'bg-primary text-white' 
                      : 'bg-surface-container text-on-surface-variant'
                  }`}
                >
                  <span className="material-symbols-outlined text-[20px]">
                    {wakeLockActive ? 'keep_public' : 'keep_off'}
                  </span>
                  {wakeLockActive ? 'Layar Aktif' : 'Layar'}
                </button>
              </div>
            )}
          <section className="space-y-md">
        <img
          src={recipe.image_url}
          alt={recipe.recipe_name}
          className="h-[280px] w-full rounded-[32px] object-cover"
        />

        <div>
          <h1 className="font-headline text-headline-lg text-on-surface">
            {recipe.recipe_name}
          </h1>

          <p className="mt-xs text-body-md text-on-surface-variant">
            {recipe.description}
          </p>
        </div>

        <RecipeDetailTabs
          activeTab={activeTab}
          onChange={setActiveTab}
        />

        {activeTab === 'info' && (
          <RecipeInfo
            description={recipe.description}
          />
        )}

        {activeTab === 'ingredients' && (
          <RecipeIngredients
            ingredients={recipe.ingredients}
          />
        )}

        {activeTab === 'steps' && (
          <RecipeSteps
            steps={recipe.steps}
          />
        )}
          </section>
        </main>
      </div>


      {/* ===== DIETARY CONFLICT MODAL ===== */}
      {hasConflict && showConflictModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-margin-mobile">
          <div className="w-full max-w-[400px] rounded-[24px] bg-surface p-xl shadow-lg">
            
            {/* Header */}
            <div className="flex items-start justify-between mb-md">
              <div className="flex items-center gap-sm">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-error/10">
                  <AlertTriangle className="h-5 w-5 text-error" />
                </div>
                <h2 className="font-headline text-headline-sm text-on-surface">
                  Perhatian!
                </h2>
              </div>
              <button
                onClick={() => setShowConflictModal(false)}
                className="rounded-full p-1 hover:bg-surface-variant"
              >
                <X className="h-5 w-5 text-on-surface-variant" />
              </button>
            </div>

            {/* Body */}
            <div className="space-y-sm mb-lg">
              <p className="text-body-md text-on-surface">
                Resep ini mengandung bahan yang mungkin tidak cocok dengan pantangan kamu:
              </p>
              <div className="flex flex-wrap gap-xs">
                {conflicts.map((item, index) => (
                  <span
                    key={index}
                    className="rounded-full bg-error/10 px-md py-xs text-body-sm font-medium text-error"
                  >
                    ⚠️ {item}
                  </span>
                ))}
              </div>
              <p className="text-body-sm text-on-surface-variant mt-sm">
                Kamu bisa tetap melihat resep ini, tapi harap berhati-hati atau ganti bahan yang sesuai.
              </p>
            </div>

            {/* Footer */}
            <div className="flex gap-sm">
              <button
                onClick={() => setShowConflictModal(false)}
                className="flex-1 rounded-full bg-error py-sm text-body-md font-semibold text-white hover:bg-error/90"
              >
                Saya Mengerti
              </button>
              <button
                onClick={() => {
                  setShowConflictModal(false)
                  // Nanti bisa redirect ke halaman lain
                }}
                className="flex-1 rounded-full border border-outline py-sm text-body-md font-semibold text-on-surface hover:bg-surface-variant"
              >
                Cari Resep Lain
              </button>
            </div>
          </div>
        </div>
      )}

    </PageTransition>
  )
}