import { useEffect, useMemo, useState } from 'react'

import Toast from '@/components/feedback/Toast'
import AppNavigation from '@/components/layout/AppNavigation'
import PageTransition from '@/components/layout/PageTransition'
import RecipeCardSkeleton from '@/components/ui/RecipeCardSkeleton'
import { capitalizeWords, ingredientCategories, starterIngredients } from '@/data/ingredients'
import { cookingRecipes } from '@/data/cookingRecipes'

const filters = ['Semua', 'Protein', 'Sayur']

export default function HomePage() {
  const [search, setSearch] = useState('')
  const [selectedFilter, setSelectedFilter] = useState('Semua')
  const [fridgeIngredients, setFridgeIngredients] = useState([])
  const [selectedIngredients, setSelectedIngredients] = useState([])
  const [appliedIngredients, setAppliedIngredients] = useState([])
  const [savedRecipes, setSavedRecipes] = useState([])
  const [toast, setToast] = useState('')
  const [userName, setUserName] = useState('')
  const [userDiet, setUserDiet] = useState({ halalOnly: false, vegetarian: false, glutenFree: false })
  const [userAllergies, setUserAllergies] = useState([])

  // ===== QUERY EXPANSION BADGE STATE =====
  const [expandedQueries, setExpandedQueries] = useState([])
  const [showExpansion, setShowExpansion] = useState(false)
  // =======================================


  useEffect(() => {
    try {
      const savedIngredients = JSON.parse(localStorage.getItem('user_ingredients'))
      const validIngredients = Array.isArray(savedIngredients) && savedIngredients.length
        ? savedIngredients
        : starterIngredients
      setFridgeIngredients(validIngredients)
      setSelectedIngredients(validIngredients.slice(0, 4))
      setAppliedIngredients(validIngredients.slice(0, 4))
      setSavedRecipes(JSON.parse(localStorage.getItem('saved_recipes')) || [])
    } catch {
      setFridgeIngredients(starterIngredients)
      setSelectedIngredients(starterIngredients.slice(0, 4))
      setAppliedIngredients(starterIngredients.slice(0, 4))
    }
    setUserName(localStorage.getItem('user_name') || '')
    try { setUserDiet(JSON.parse(localStorage.getItem('user_diet')) || { halalOnly: false, vegetarian: false, glutenFree: false }) } catch {}
    try { const a = JSON.parse(localStorage.getItem('user_allergies')); setUserAllergies(Array.isArray(a) ? a : []) } catch {}
  }, [])

  useEffect(() => {
    if (!toast) return undefined

    const timer = window.setTimeout(() => setToast(''), 1800)
    return () => window.clearTimeout(timer)
  }, [toast])

  // ===== QUERY EXPANSION LOGIC =====
  const handleSearchChange = (value) => {
    setSearch(value)
    
    // Simulasi query expansion (nanti ganti API Rocchio)
    if (value.trim().length >= 3) {
      const dummyExpansions = {
        'ayam': ['sambal', 'cabai', 'rica-rica', 'taliwang'],
        'soto': ['kuah', 'bening', 'ayam', 'lamongan'],
        'nasi': ['goreng', 'uduk', 'kuning', 'liwet'],
        'sayur': ['sop', 'tumis', 'lodeh', 'asem'],
      }
      
      const matchedKey = Object.keys(dummyExpansions).find(key => 
        value.toLowerCase().includes(key)
      )
      
      if (matchedKey) {
        setExpandedQueries(dummyExpansions[matchedKey])
        setShowExpansion(true)
      } else {
        setExpandedQueries([])
        setShowExpansion(false)
      }
    } else {
      setExpandedQueries([])
      setShowExpansion(false)
    }
  }

  const handleExpandedQueryClick = (query) => {
    const newSearch = search + ' ' + query 
    setSearch(newSearch)
    handleSearchChange(newSearch)
}
  // =================================


  const [isSearching, setIsSearching] = useState(false)
  const [rankedRecipes, setRankedRecipes] = useState([])

  useEffect(() => {
    const fetchRecommendations = async () => {
      setIsSearching(true)
      
      const query = search.trim().toLowerCase()
      // Gabungkan query pencarian dengan bahan kulkas yang dicentang
      const allIngredients = [...appliedIngredients]
      if (query) allIngredients.push(...query.split(' '))
        
      if (allIngredients.length === 0) {
        setRankedRecipes([{
          id: 997,
          name: 'allIngredients is empty',
          img: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80',
          tags: ['Error'],
          rating: '0',
          matchPercent: 0,
          matchCount: 0,
          ingredients: []
        }])
        setIsSearching(false)
        return
      }

      import('@/services/api').then(async ({ getRecommendations }) => {
        try {
          const results = await getRecommendations(1, allIngredients, 20, query, appliedIngredients)
          
          // Map backend results directly without mock data
          const mappedRecipes = results.map(r => {
            return {
              id: r.recipe_id,
              name: r.recipe_name,
              img: r.image_url || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80',
              tags: ['Rekomendasi'],
              rating: r.rating || '4.5',
              matchPercent: Number.isFinite(Number(r.ingredient_match_percent ?? r.match_percent)) ? Math.round(Number(r.ingredient_match_percent ?? r.match_percent)) : 0,
              matchCount: r.matched_ingredients ? r.matched_ingredients.length : 0,
              totalIngredients: r.total_ingredients || 0,
              matchedIngredients: r.matched_ingredients || [],
              missingIngredients: r.missing_ingredients || [],
              ingredients: []
            }
          })
          
          // Bypass local filters for debugging to ensure we render something
          if (!results || results.length === 0) {
            setRankedRecipes([{
              id: 999,
              name: 'Tidak ada resep ditemukan.',
              img: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80',
              tags: ['Info'],
              rating: '0',
              matchPercent: 0,
              matchCount: 0,
              ingredients: []
            }]);
          } else {
            setRankedRecipes(mappedRecipes)
          }
        } catch (error) {
          console.error("Failed to fetch recipes", error)
          setRankedRecipes([{
            id: 998,
            name: 'Terjadi kesalahan saat memuat resep.',
            img: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80',
            tags: ['Error'],
            rating: '0',
            matchPercent: 0,
            matchCount: 0,
            ingredients: []
          }]);
        } finally {
          setIsSearching(false)
        }
      })
    }

    // Debounce API calls
    const timeoutId = setTimeout(() => {
      fetchRecommendations()
    }, 500)

    return () => clearTimeout(timeoutId)
  }, [search, appliedIngredients, userDiet])

  const toggleIngredient = (ingredient) => {
    setSelectedIngredients((prev) =>
      prev.includes(ingredient)
        ? prev.filter((item) => item !== ingredient)
        : [...prev, ingredient]
    )
  }

  const applyIngredientSearch = () => {
    setAppliedIngredients(selectedIngredients)
  }

  const toggleSaveRecipe = (recipe) => {
    const isSaved = savedRecipes.includes(recipe.id)
    const nextSaved = isSaved
      ? savedRecipes.filter((id) => id !== recipe.id)
      : [...savedRecipes, recipe.id]

    setSavedRecipes(nextSaved)
    localStorage.setItem('saved_recipes', JSON.stringify(nextSaved))
    setToast(isSaved ? `"${recipe.name}" dikeluarkan dari Resep Saya.` : `"${recipe.name}" disimpan ke Resep Saya!`)
  }

  return (
    <PageTransition>
      <div className="min-h-screen bg-surface pb-32 text-on-surface md:pb-8">
        <AppNavigation active="beranda" />

        <main className="mx-auto max-w-7xl px-margin-mobile pt-8 md:px-margin-desktop">
          <header className="mb-8">
            <h1 className="mb-2 font-headline text-3xl font-bold leading-tight text-primary md:text-4xl">
              {userName ? (
                <>{`Halo, ${userName}!`}<br /><span className="text-2xl md:text-3xl">Mau masak apa hari ini?</span></>
              ) : 'Mau masak apa hari ini?'}
            </h1>
            <p className="text-on-surface-variant">Temukan resep dari bahan yang ada di kulkas Anda.</p>
          </header>

          <div className="relative mb-8 w-full">
            <div className="relative w-full">
              <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline">search</span>
              <input
                value={search}
                onChange={(event) => handleSearchChange(event.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.target.blur();
                  }
                }}
                className="block w-full rounded-xl border-[1.5px] border-outline-variant/50 bg-surface-container-lowest py-4 pl-12 pr-24 shadow-sm outline-none transition-all placeholder:text-outline focus:border-primary focus:bg-surface focus:ring-2 focus:ring-primary"
                placeholder="Cari resep ayam, nasi goreng, dll..."
              />
              <div className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center">
                <button 
                  onClick={() => {
                    if (document.activeElement) document.activeElement.blur()
                  }}
                  className="flex items-center justify-center rounded-xl bg-primary px-5 py-2 text-sm font-bold text-white transition-colors hover:bg-primary/90"
                >
                  Cari
                </button>
              </div>
            </div>

          {/* ===== QUERY EXPANSION BADGE + ROCCHIO INDICATOR ===== */}
            {showExpansion && expandedQueries.length > 0 && (
              <div className="mt-3 rounded-2xl border border-primary/20 bg-primary/5 p-4">
                
                {/* ===== ROCCHIO INDICATOR ===== */}
                <div className="flex items-center gap-2 mb-3">
                  <span className="flex items-center gap-1 rounded-md border border-tertiary/30 bg-transparent px-2.5 py-1 text-xs font-medium text-tertiary">
                  Rekomendasi Pintar
                  </span>
                  <span className="text-xs text-on-surface-variant">
                    Relevansi +87% • 15 resep ditemukan
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-medium text-primary">
                    Dicari juga:
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {expandedQueries.map((query, index) => (
                      <button
                        key={index}
                        onClick={() => handleExpandedQueryClick(query)}
                        className="cursor-pointer rounded-md border border-primary/30 bg-transparent px-2.5 py-1 text-xs font-medium text-primary transition-colors hover:bg-primary/10"
                      >
                        {query}
                      </button>
                    ))}
                  </div>
                </div>
                <p className="mt-1 text-xs text-on-surface-variant">
                  Hasil pencarian diperluas dengan kata kunci terkait untuk hasil yang lebih relevan.
                </p>
              </div>
            )}
          </div>


          <div className="w-full">
            <div className="space-y-8">
              <section className="relative overflow-hidden rounded-[24px] border-[1.5px] border-tertiary-container/10 bg-surface-bright p-6 shadow-card">
                <div className="absolute right-0 top-0 h-32 w-32 rounded-bl-full bg-secondary-container/30" />

                <div className="relative mb-5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined fill text-secondary-container">kitchen</span>
                    <h2 className="font-headline text-xl font-bold text-primary">Bahan di Kulkasmu</h2>
                  </div>
                  <a href="/kulkas" className="text-sm font-bold text-on-tertiary-container transition-colors hover:underline">
                    Lihat Kulkas
                  </a>
                </div>

                <p className="relative mb-5 text-sm text-on-surface-variant">
                  Pilih bahan yang ingin Anda masak hari ini. Resep di bawah akan otomatis menyesuaikan.
                </p>

                <div className="mb-4 flex gap-6 border-b border-outline-variant/30 overflow-x-auto hide-scrollbar">
                  {filters.map((filter) => (
                    <button
                      key={filter}
                      onClick={() => setSelectedFilter(filter)}
                      className={[
                        'whitespace-nowrap border-b-2 pb-2 text-xs font-bold transition-colors',
                        selectedFilter === filter
                          ? 'border-primary text-primary'
                          : 'border-transparent text-on-surface-variant hover:text-primary',
                      ].join(' ')}
                    >
                      {filter}
                    </button>
                  ))}
                </div>

                {(() => {
                  const proteinItems = ingredientCategories.find((c) => c.tabKey === 'protein')?.items || []
                  const sayurItems = ingredientCategories.find((c) => c.tabKey === 'sayur')?.items || []
                  const filteredIngredients = fridgeIngredients.filter((ing) => {
                    const lower = ing.toLowerCase()
                    if (selectedFilter === 'Protein') return proteinItems.includes(lower)
                    if (selectedFilter === 'Sayur') return sayurItems.includes(lower)
                    return true
                  })
                  if (!fridgeIngredients.length) return null
                  if (!filteredIngredients.length) {
                    return (
                      <p className="mb-5 text-xs italic text-outline">
                        Tidak ada bahan kategori {selectedFilter} di kulkasmu.
                      </p>
                    )
                  }
                  return (
                    <div className="mb-5 flex flex-wrap gap-2.5">
                      {filteredIngredients.slice(0, 18).map((ingredient) => {
                        const selected = selectedIngredients.includes(ingredient)

                        return (
                          <button
                            key={ingredient}
                            onClick={() => toggleIngredient(ingredient)}
                            className={[
                              'flex items-center gap-2 rounded-md border-[1.5px] px-3 py-1.5 text-sm font-semibold transition-all duration-150',
                              selected
                                ? 'border-primary bg-primary text-white shadow-sm'
                                : 'border-outline-variant/40 bg-surface text-on-surface hover:border-primary/50',
                            ].join(' ')}
                          >
                            {capitalizeWords(ingredient)}
                            {selected && <span className="material-symbols-outlined text-[16px]">check</span>}
                          </button>
                        )
                      })}
                    </div>
                  )
                })()}
                {fridgeIngredients.length ? (
                  <>
                    <div className="flex justify-end">
                      <button
                        onClick={applyIngredientSearch}
                        className="flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-bold text-white shadow-[0_4px_12px_rgba(28,20,9,0.15)] transition-all duration-200 hover:bg-primary/90 active:scale-95"
                      >
                        <span className="material-symbols-outlined text-[18px]">search</span>
                        Cari Resep
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="mt-4 rounded-xl border border-outline-variant/30 bg-surface-container-lowest p-4 text-center">
                    <span className="material-symbols-outlined mb-2 text-3xl text-outline">kitchen</span>
                    <p className="mb-3 text-sm text-on-surface-variant">Kulkas Anda masih kosong.</p>
                    <a href="/tambahbahan" className="inline-flex rounded-full bg-surface-container-high px-4 py-2 text-sm font-bold text-primary transition-colors hover:bg-surface-dim">
                      Isi Kulkas Sekarang
                    </a>
                  </div>
                )}
              </section>

              <section>
                <div className="mb-6 flex items-end justify-between">
                  <div>
                    <h2 className="flex items-center gap-2 font-headline text-2xl font-bold text-primary">
                      <span className="material-symbols-outlined fill text-tertiary-container">sort</span>
                      Ranking Resep Kulkasmu
                    </h2>
                    <p className="mt-1 text-sm text-on-surface-variant">
                      Diurutkan berdasarkan total ketersediaan bahan di kulkasmu.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {isSearching ? (
                    <>
                      <RecipeCardSkeleton />
                      <RecipeCardSkeleton />
                      <RecipeCardSkeleton />
                      <RecipeCardSkeleton />
                    </>
                  ) : (
                    rankedRecipes.map((recipe) => (
                      <RecipeCard
                        key={recipe.id}
                        recipe={recipe}
                        isSaved={savedRecipes.includes(recipe.id)}
                        onSave={() => toggleSaveRecipe(recipe)}
                        userAllergies={userAllergies}
                      />
                    ))
                  )}
                </div>
              </section>
            </div>
          </div>
        </main>

        <Toast message={toast} />
      </div>
    </PageTransition>
  )
}

function RecipeCard({ recipe, isSaved, onSave, userAllergies = [] }) {
  const allergyMatches = recipe.ingredients.filter((ing) =>
    userAllergies.some((a) => a && ing.toLowerCase().includes(a.toLowerCase()))
  )
  return (
    <article className="group relative flex cursor-pointer flex-col overflow-hidden rounded-[20px] border-[1.5px] border-tertiary-container/10 bg-surface-bright shadow-sm transition-shadow hover:shadow-md">
      <a href={`/detail?id=${recipe.id}`} className="block">
        <div className="relative h-44 overflow-hidden bg-surface-container">
          <img
            src={recipe.img}
            alt={recipe.name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-md bg-surface-bright/95 px-2.5 py-1 text-xs font-bold text-primary shadow-sm backdrop-blur-sm">
            <span className="h-2 w-2 rounded-full bg-primary" />
            {recipe.matchPercent}% cocok
          </span>
        </div>
      </a>

      <button
        onClick={onSave}
        className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-surface-bright/90 text-primary shadow-sm backdrop-blur-sm transition-transform hover:scale-110 active:scale-95"
        aria-label="Simpan resep"
      >
        <span className={['material-symbols-outlined text-[20px]', isSaved ? 'fill' : ''].join(' ')}>
          bookmark
        </span>
      </button>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-semibold text-on-surface-variant">
          {recipe.tags.map((tag, idx) => (
            <span key={tag} className="inline-flex items-center gap-2">
              {idx > 0 && <span className="text-outline-variant">·</span>}
              <span>{tag}</span>
            </span>
          ))}
        </div>
        <a href={`/detail?id=${recipe.id}`}>
          <h3 className="mb-1 font-headline text-lg font-bold leading-tight text-primary transition-colors group-hover:text-tertiary">
            {recipe.name}
          </h3>
        </a>
        <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-on-surface-variant">
          <span className="text-primary font-semibold">
            {recipe.matchCount} bahan tersedia
            {typeof recipe.totalIngredients === 'number' && recipe.totalIngredients > recipe.matchCount
              ? ` · ${recipe.totalIngredients - recipe.matchCount} belum tersedia`
              : ''}
          </span>
          {recipe.cookTime && (
            <span className="inline-flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px]">schedule</span>
              {recipe.cookTime}
            </span>
          )}
          {recipe.difficulty && (
            <span className="inline-flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px]">signal_cellular_alt</span>
              {recipe.difficulty}
            </span>
          )}
        </div>
        {allergyMatches.length > 0 && (
          <div className="mb-3 flex items-center gap-1.5 rounded-lg bg-red-50 border border-red-200/50 px-3 py-1.5 text-[11px] font-bold text-red-700">
            <span className="material-symbols-outlined fill text-[13px] text-red-500">warning</span>
            Mengandung: {allergyMatches.map((a) => a.replace(/\b\w/g, (c) => c.toUpperCase())).join(', ')}
          </div>
        )}
      </div>
    </article>
  )
}
