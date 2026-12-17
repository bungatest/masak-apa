import { useEffect, useState, useMemo } from 'react'

import PageTransition from '@/components/layout/PageTransition'
import { getIngredients } from '@/services/api'
import { capitalizeWords } from '@/data/ingredients'

export default function AddIngredientsPage() {
  const [selected, setSelected] = useState([])
  const [allIngredients, setAllIngredients] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [isReady, setIsReady] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const timer = window.setTimeout(() => setIsReady(true), 50)
    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const data = await getIngredients()
        // Format string to Capitalize
        setAllIngredients(data.map(capitalizeWords))
      } catch (e) {
        console.error(e)
      } finally {
        setIsLoading(false)
      }
    }
    fetchAll()
  }, [])

  const toggleIngredient = (item) => {
    if (selected.includes(item)) {
      setSelected((prev) => prev.filter((value) => value !== item))
    } else {
      setSelected((prev) => [...prev, item])
    }
  }

  const finish = () => {
    localStorage.setItem('has_onboarded', 'true')
    // We lowercase back the selected ingredients for the ML Engine
    localStorage.setItem('user_ingredients', JSON.stringify(selected.map(s => s.toLowerCase())))
    window.location.href = '/'
  }

  const filteredIngredients = useMemo(() => {
    if (!searchQuery.trim()) {
      return allIngredients.slice(0, 50) // Show top 50 if no search
    }
    const q = searchQuery.toLowerCase()
    return allIngredients
      .filter((ing) => ing.toLowerCase().includes(q))
      .slice(0, 50) // Limit results for performance
  }, [allIngredients, searchQuery])

  return (
    <PageTransition>
      <main className="relative min-h-screen overflow-hidden bg-surface text-on-surface">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-30"
          style={{ backgroundImage: "url('https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1600&q=80')" }}
        />
        <div className="absolute inset-0 bg-surface-variant/40 backdrop-blur-sm" />

        <div className="fixed inset-0 z-50 flex items-center justify-center p-margin-mobile md:p-0">
          <section className={['flex max-h-[92vh] w-full max-w-3xl flex-col rounded-[28px] border-[1.5px] border-tertiary-container/15 bg-surface-bright shadow-[0_12px_36px_rgba(28,20,9,0.12)] transition-all duration-300', isReady ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-3 scale-95 opacity-0'].join(' ')}>
            <header className="shrink-0 rounded-t-[28px] border-b-[1.5px] border-secondary/10 bg-surface-bright p-md">
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h1 className="font-headline text-headline-md text-primary">Isi Kulkas Pertamamu</h1>
                    <p className="text-sm text-on-surface-variant">Cari dari 6000++ bahan yang dikenali AI kami.</p>
                  </div>
                  <button aria-label="Kembali" onClick={() => window.history.back()} className="rounded-full p-2 text-on-surface-variant transition-colors hover:bg-surface-container hover:text-primary">
                    <span className="material-symbols-outlined">arrow_back</span>
                  </button>
                </div>
                
                {/* Search Bar */}
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline">search</span>
                  <input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Ketik bahan masakan (misal: bawang, ayam, tahu)..."
                    className="w-full rounded-xl border-[1.5px] border-outline-variant/50 bg-surface-container-lowest py-3 pl-12 pr-4 outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </div>

                {/* Selected Chips */}
                {selected.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-2">
                    {selected.map(item => (
                      <span key={item} className="inline-flex items-center gap-1 rounded-full bg-primary-container px-3 py-1 text-xs font-bold text-on-primary-container">
                        {item}
                        <button onClick={() => toggleIngredient(item)} className="material-symbols-outlined text-[14px] hover:text-primary">close</button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </header>

            <div className="flex-1 overflow-y-auto bg-surface-container-lowest/50 p-md">
              {isLoading ? (
                <div className="flex h-full items-center justify-center">
                  <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary/20 border-l-primary" />
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {filteredIngredients.length === 0 ? (
                    <p className="w-full text-center text-on-surface-variant py-8">Tidak menemukan bahan yang cocok.</p>
                  ) : (
                    filteredIngredients.map((item) => {
                      const checked = selected.includes(item)
                      return (
                        <button
                          key={item}
                          onClick={() => toggleIngredient(item)}
                          className={[
                            'flex items-center gap-2 rounded-chip border-[1.5px] px-4 py-2 text-label-md shadow-sm transition-all duration-200',
                            checked
                              ? 'border-primary-container bg-primary-container text-white shadow-md'
                              : 'border-outline-variant/30 bg-surface text-on-surface hover:bg-surface-container',
                          ].join(' ')}
                        >
                          {item}
                          {checked ? <span className="material-symbols-outlined text-[16px]">check</span> : <span className="material-symbols-outlined text-[16px] text-outline-variant">add</span>}
                        </button>
                      )
                    })
                  )}
                </div>
              )}
            </div>

            <footer className="flex shrink-0 items-center justify-between rounded-b-[28px] border-t-[1.5px] border-secondary/10 bg-surface-bright p-md">
              <span className={['rounded-full px-4 py-2 text-sm font-bold', selected.length ? 'bg-primary-container text-white' : 'bg-surface-container-high text-primary'].join(' ')}>
                {selected.length} bahan siap!
              </span>
              <button onClick={finish} className="flex items-center gap-2 rounded-[28px] bg-primary px-8 py-3 text-label-md font-bold text-on-primary shadow-[0_4px_12px_rgba(28,20,9,0.15)] transition-all duration-200 hover:bg-primary/90 active:scale-95">
                Selesai & Mulai
                <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
              </button>
            </footer>
          </section>
        </div>
      </main>
    </PageTransition>
  )
}
