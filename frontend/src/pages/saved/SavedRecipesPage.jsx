import { useEffect, useMemo, useState } from 'react'

import Toast from '@/components/feedback/Toast'
import AppNavigation from '@/components/layout/AppNavigation'
import PageTransition from '@/components/layout/PageTransition'
import { capitalizeWords, starterIngredients } from '@/data/ingredients'
import { cookingRecipes } from '@/data/cookingRecipes'

export default function SavedRecipesPage() {
  const [activeTab, setActiveTab] = useState('tersimpan')
  const [savedRecipeIds, setSavedRecipeIds] = useState([])
  const [userIngredients, setUserIngredients] = useState(starterIngredients)
  const [boughtIngredients, setBoughtIngredients] = useState([])
  const [toast, setToast] = useState('')

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('saved_recipes'))
      const ingredients = JSON.parse(localStorage.getItem('user_ingredients'))

      setSavedRecipeIds(Array.isArray(saved) ? saved : [])
      setUserIngredients(Array.isArray(ingredients) && ingredients.length ? ingredients : starterIngredients)
    } catch {
      setSavedRecipeIds([])
      setUserIngredients(starterIngredients)
    }
  }, [])

  useEffect(() => {
    if (!toast) return undefined

    const timer = window.setTimeout(() => setToast(''), 1800)
    return () => window.clearTimeout(timer)
  }, [toast])

  const [savedRecipes, setSavedRecipes] = useState([])

  useEffect(() => {
    const fetchSaved = async () => {
      if (savedRecipeIds.length === 0) {
        setSavedRecipes([])
        return
      }
      try {
        const { getRecipeDetail } = await import('@/services/api')
        const fetched = []
        for (const id of savedRecipeIds) {
          const data = await getRecipeDetail(id, 1)
          if (data) {
            fetched.push({
              id: data.recipe_id,
              name: data.recipe_name,
              img: data.image_url || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80',
              tags: ['Tersimpan'],
              ingredients: data.ingredients ? data.ingredients.map(i => i.name) : []
            })
          }
        }
        setSavedRecipes(fetched)
      } catch (e) {
        console.error(e)
      }
    }
    fetchSaved()
  }, [savedRecipeIds])

  const removeRecipe = (recipe) => {
    const next = savedRecipeIds.filter((id) => id !== recipe.id)
    setSavedRecipeIds(next)
    localStorage.setItem('saved_recipes', JSON.stringify(next))
    setToast(`"${recipe.name}" dikeluarkan dari Resep Saya.`)
  }

  const buyIngredient = (ingredient) => {
    if (boughtIngredients.includes(ingredient)) return

    const nextUserIngredients = Array.from(new Set([...userIngredients, ingredient]))
    setBoughtIngredients((prev) => [...prev, ingredient])
    setUserIngredients(nextUserIngredients)
    localStorage.setItem('user_ingredients', JSON.stringify(nextUserIngredients))
    setToast(`"${capitalizeWords(ingredient)}" dibeli & dimasukkan ke Kulkas!`)
  }

  return (
    <PageTransition>
      <div className="min-h-screen bg-surface pb-32 text-on-surface md:pb-8">
        <AppNavigation active="resep" />

        <main className="mx-auto max-w-7xl px-margin-mobile pt-8 md:px-margin-desktop">
          <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <h1 className="font-headline text-3xl font-bold leading-tight text-primary">
              Resep Saya
            </h1>

            <div className="flex w-full rounded-full bg-surface-container-high p-1 shadow-sm md:w-auto">
              <button
                onClick={() => setActiveTab('tersimpan')}
                className={[
                  'flex-1 rounded-full px-6 py-2.5 text-center transition-all duration-200 md:w-40',
                  activeTab === 'tersimpan'
                    ? 'bg-surface font-bold text-primary shadow-sm'
                    : 'text-on-surface-variant hover:text-primary',
                ].join(' ')}
              >
                Tersimpan
              </button>
              <button
                onClick={() => setActiveTab('belanja')}
                className={[
                  'flex-1 rounded-full px-6 py-2.5 text-center transition-all duration-200 md:w-40',
                  activeTab === 'belanja'
                    ? 'bg-surface font-bold text-primary shadow-sm'
                    : 'text-on-surface-variant hover:text-primary',
                ].join(' ')}
              >
                Daftar Belanja
              </button>
            </div>
          </div>

          {activeTab === 'tersimpan' ? (
            <SavedRecipeGrid
              savedRecipes={savedRecipes}
              userIngredients={userIngredients}
              onRemove={removeRecipe}
            />
          ) : (
            <ShoppingLists
              savedRecipes={savedRecipes}
              userIngredients={userIngredients}
              boughtIngredients={boughtIngredients}
              onBuy={buyIngredient}
            />
          )}
        </main>

        <Toast message={toast} />
      </div>
    </PageTransition>
  )
}

function SavedRecipeGrid({ savedRecipes, userIngredients, onRemove }) {
  if (savedRecipes.length === 0) {
    return (
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <div className="col-span-1 flex min-h-[260px] flex-col items-center justify-center rounded-[20px] border-[2px] border-dashed border-outline-variant/50 bg-surface-container-lowest p-8 text-center sm:col-span-2 lg:col-span-3">
          <span className="material-symbols-outlined mb-3 text-[48px] text-outline">bookmark_border</span>
          <h2 className="mb-1 font-headline text-lg font-bold text-primary">Belum Ada Resep Tersimpan</h2>
          <p className="max-w-sm text-sm text-on-surface-variant">
            Eksplorasi beranda dan simpan resep favoritmu untuk menemukannya di sini.
          </p>
        </div>
        <ExploreCard />
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {savedRecipes.map((recipe) => (
        <SavedRecipeCard
          key={recipe.id}
          recipe={recipe}
          userIngredients={userIngredients}
          onRemove={() => onRemove(recipe)}
        />
      ))}
      <ExploreCard />
    </div>
  )
}

function SavedRecipeCard({ recipe, userIngredients, onRemove }) {
  const matched = recipe.ingredients.filter((ingredient) =>
    userIngredients.some((userIngredient) =>
      ingredient.includes(userIngredient) || userIngredient.includes(ingredient)
    )
  )
  const relevance = Math.round((matched.length / recipe.ingredients.length) * 100)
  const strongMatch = relevance > 50

  return (
    <article className="group relative flex cursor-pointer flex-col overflow-hidden rounded-[20px] border-[1.5px] border-tertiary-container/10 bg-surface-bright shadow-sm transition-all hover:shadow-md">
      <div className="relative aspect-[4/3] shrink-0 overflow-hidden">
        <a href={`/detail?id=${recipe.id}`}>
          <img
            src={recipe.img}
            alt={recipe.name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </a>

        <button
          onClick={onRemove}
          className="absolute right-3 top-3 z-10 flex items-center justify-center rounded-full bg-surface-bright/90 p-2 text-primary shadow-sm backdrop-blur-sm transition-transform hover:scale-110 active:scale-95"
          aria-label="Hapus dari resep tersimpan"
        >
          <span className="material-symbols-outlined fill text-[20px]">bookmark</span>
        </button>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div>
          <span className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-secondary">
            {recipe.tags.join(' • ')}
          </span>
          <a href={`/detail?id=${recipe.id}`}>
            <h3 className="mb-1 font-headline text-lg font-bold leading-tight text-primary transition-colors group-hover:text-tertiary">
              {recipe.name}
            </h3>
          </a>
          <p className="mb-4 line-clamp-2 text-sm text-on-surface-variant">
            Resep favoritmu yang siap dimasak kapan saja dari koleksi MasakApa.
          </p>

          <div className={[
            'mb-4 flex flex-col gap-1 rounded-xl border p-3 transition-all',
            strongMatch
              ? 'border-primary-container bg-primary text-white'
              : 'border-outline-variant/30 bg-surface-container-high text-on-surface-variant',
          ].join(' ')}>
            <div className="flex items-center gap-1">
              <span className="material-symbols-outlined text-[16px]">{strongMatch ? 'verified' : 'info'}</span>
              <span className="text-sm font-bold">Match {relevance}%</span>
            </div>
            <span className="text-xs opacity-90">
              {matched.length ? `Bahan cocok: ${matched.map(capitalizeWords).join(', ')}` : 'Tidak ada bahan cocok.'}
            </span>
          </div>
        </div>
      </div>
    </article>
  )
}

function ShoppingLists({ savedRecipes, userIngredients, boughtIngredients, onBuy }) {
  const sections = savedRecipes
    .map((recipe) => ({
      recipe,
      missing: recipe.ingredients.filter((ingredient) =>
        !userIngredients.some((userIngredient) =>
          ingredient.includes(userIngredient) || userIngredient.includes(ingredient)
        )
      ),
    }))
    .filter((section) => section.missing.length > 0)

  if (savedRecipes.length === 0) {
    return (
      <EmptyShoppingState
        title="Belum Ada Daftar Belanja"
        description="Simpan resep dulu dari Beranda, nanti bahan yang kurang akan muncul di sini."
      />
    )
  }

  if (sections.length === 0) {
    return (
      <EmptyShoppingState
        title="Semua Bahan Lengkap"
        description="Bahan untuk resep tersimpan sudah tersedia di kulkasmu."
      />
    )
  }

  return (
    <div className="space-y-6">
      {sections.map(({ recipe, missing }) => (
        <section key={recipe.id} className="relative overflow-hidden rounded-[24px] border-[1.5px] border-tertiary-container/10 bg-surface-bright p-6 shadow-card">
          <div className="absolute right-0 top-0 h-32 w-32 rounded-bl-full bg-error-container/30" />
          <div className="relative mb-5 flex items-center justify-between">
            <div>
              <h2 className="flex items-center gap-2 font-headline text-xl font-bold text-primary">
                <span className="material-symbols-outlined fill text-error">shopping_basket</span>
                Kekurangan Bahan
              </h2>
              <p className="mt-1 text-sm text-on-surface-variant">
                Untuk memasak <span className="font-bold text-primary">{recipe.name}</span>
              </p>
            </div>
          </div>

          <ul className="space-y-1.5">
            {missing.map((ingredient) => {
              const bought = boughtIngredients.includes(ingredient)

              return (
                <li key={ingredient} className="transition-all duration-300">
                  <label className="group flex cursor-pointer items-start gap-4 rounded-xl p-3 transition-colors hover:bg-surface-container">
                    <button
                      type="button"
                      onClick={() => onBuy(ingredient)}
                      className={[
                        'mt-0.5 flex h-6 w-6 items-center justify-center rounded-md border-2 transition-all',
                        bought
                          ? 'border-primary-container bg-primary-container text-white'
                          : 'border-outline-variant text-transparent',
                      ].join(' ')}
                      aria-label={`Tandai ${ingredient} dibeli`}
                    >
                      <span className="material-symbols-outlined text-[16px]">check</span>
                    </button>
                    <div className="flex-grow pt-0.5">
                      <span className={['block text-base font-bold transition-colors group-hover:text-tertiary', bought ? 'text-outline line-through' : 'text-primary'].join(' ')}>
                        {capitalizeWords(ingredient)}
                      </span>
                      <span className="text-xs text-on-surface-variant">Kekurangan bahan resep</span>
                    </div>
                  </label>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </div>
  )
}

function EmptyShoppingState({ title, description }) {
  return (
    <div className="flex min-h-[260px] flex-col items-center justify-center rounded-[20px] border-[2px] border-dashed border-outline-variant/50 bg-surface-container-lowest p-8 text-center">
      <span className="material-symbols-outlined mb-3 text-[48px] text-outline">shopping_basket</span>
      <h2 className="mb-1 font-headline text-lg font-bold text-primary">{title}</h2>
      <p className="max-w-sm text-sm text-on-surface-variant">{description}</p>
    </div>
  )
}

function ExploreCard() {
  return (
    <a href="/" className="flex min-h-[340px] flex-col items-center justify-center overflow-hidden rounded-[20px] border-[2px] border-dashed border-outline-variant/50 bg-surface-container-lowest p-6 transition-all hover:bg-surface-container-low">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-surface-container-high text-on-surface-variant">
        <span className="material-symbols-outlined text-[32px]">search</span>
      </div>
      <h3 className="mb-1 text-center font-headline text-lg font-bold text-primary">Cari Resep Baru</h3>
      <p className="text-center text-sm text-on-surface-variant">Eksplorasi resep nusantara lainnya.</p>
    </a>
  )
}
