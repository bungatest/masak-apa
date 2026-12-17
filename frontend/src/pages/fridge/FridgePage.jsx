import { useEffect, useMemo, useState } from 'react'

import Toast from '@/components/feedback/Toast'
import AppNavigation from '@/components/layout/AppNavigation'
import PageTransition from '@/components/layout/PageTransition'
import ConflictModal from '@/components/ui/ConflictModal'
import {
  capitalizeWords,
  getIngredientConflict,
  ingredientCategories,
  isMainIngredient,
  popularIngredients,
  starterIngredients,
} from '@/data/ingredients'

const tabs = [
  { key: 'semua', label: 'Semua' },
  { key: 'protein', label: 'Protein' },
  { key: 'karbo', label: 'Karbohidrat' },
  { key: 'sayur', label: 'Sayuran' },
  { key: 'bumbu', label: 'Bumbu & Lainnya' },
]

export default function FridgePage() {
  const [ingredients, setIngredients] = useState([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [activeTab, setActiveTab] = useState('semua')
  const [search, setSearch] = useState('')
  const [toast, setToast] = useState('')
  const [pending, setPending] = useState(null)

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('user_ingredients'))
      setIngredients(Array.isArray(saved) && saved.length ? saved : starterIngredients)
    } catch {
      setIngredients(starterIngredients)
    }
  }, [])

  useEffect(() => {
    if (ingredients.length) {
      localStorage.setItem('user_ingredients', JSON.stringify(ingredients))
    }
  }, [ingredients])

  useEffect(() => {
    if (!toast) return undefined

    const timer = window.setTimeout(() => setToast(''), 1800)
    return () => window.clearTimeout(timer)
  }, [toast])

  const modalResults = useMemo(() => {
    const query = search.trim().toLowerCase()
    const rows = ingredientCategories.flatMap((category) =>
      category.items
        .filter(() => activeTab === 'semua' || category.tabKey === activeTab)
        .filter((item) => !query || item.includes(query))
        .map((item) => ({ item, category: category.name }))
    )

    return rows.sort((a, b) => a.item.localeCompare(b.item))
  }, [activeTab, search])

  const groupedModalResults = useMemo(() => {
    return modalResults.reduce((groups, row) => {
      const letter = row.item.charAt(0).toUpperCase()
      groups[letter] = groups[letter] || []
      groups[letter].push(row)
      return groups
    }, {})
  }, [modalResults])

  const addIngredient = (item, withToast = true) => {
    if (ingredients.includes(item)) return

    const conflict = getIngredientConflict(item)
    if (conflict.hasConflict) {
      setPending({ item, conflict })
      return
    }

    setIngredients((prev) => [...prev, item])
    if (withToast) setToast(`${capitalizeWords(item)} ditambahkan ke kulkas!`)
  }

  const removeIngredient = (item, withToast = true) => {
    setIngredients((prev) => prev.filter((value) => value !== item))
    if (withToast) setToast(`${capitalizeWords(item)} dikeluarkan dari kulkas.`)
  }

  const submitSearch = () => {
    const payload = {
      query: {
        main_ingredients: ingredients.filter(isMainIngredient),
        seasonings: ingredients.filter((item) => !isMainIngredient(item)),
      },
    }

    localStorage.setItem('last_query_payload', JSON.stringify(payload))
    setToast('Mencari resep terbaik...')
    window.setTimeout(() => {
      window.location.href = '/?search=kulkas'
    }, 650)
  }

  return (
    <PageTransition>
      <div className="min-h-screen bg-surface pb-32 text-on-surface md:pb-8">
        <AppNavigation active="kulkas" />

        <main className="mx-auto max-w-7xl px-margin-mobile pt-8 md:px-margin-desktop">
          <div className="mb-8">
            <h1 className="font-headline text-3xl font-bold leading-tight text-primary">Kulkas Saya</h1>
            <p className="mt-1 text-on-surface-variant">Mengatur bahan makanan kini lebih mudah dengan filter alfabetis dan kategori.</p>
          </div>


          <section className="mb-8 rounded-2xl border-[1.5px] border-tertiary-container/10 bg-surface-bright p-5 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-headline text-base font-bold text-primary">
                Semua Bahan di Kulkas ({ingredients.length})
              </h2>
            </div>
            {ingredients.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {ingredients.map((item) => (
                  <button
                    key={item}
                    onClick={() => removeIngredient(item)}
                    className="inline-flex items-center gap-1.5 rounded-md border border-primary/30 bg-primary/5 px-2.5 py-1 text-xs font-semibold text-primary transition-colors hover:bg-red-50 hover:border-red-300 hover:text-red-700"
                    title="Klik untuk hapus dari kulkas"
                  >
                    <span>{capitalizeWords(item)}</span>
                    <span className="material-symbols-outlined text-[14px]">close</span>
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-xs italic text-outline">Belum ada bahan di kulkasmu. Gunakan pencarian di atas untuk menambahkan bahan.</p>
            )}

            <div className="mt-5 flex flex-col gap-3 border-t border-outline-variant/30 pt-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="font-headline text-sm font-bold text-primary">Siap memasak?</h3>
                <p className="text-xs text-on-surface-variant">Temukan resep dari bahan pilihanmu.</p>
              </div>
              <button
                onClick={submitSearch}
                disabled={ingredients.length === 0}
                className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-all hover:bg-primary/90 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <span className="material-symbols-outlined text-[18px]">search</span>
                Cari Resep
              </button>
            </div>
          </section>

          <div className="grid grid-cols-1 gap-6 pb-16 md:grid-cols-2 md:pb-8">
            <IngredientSection title="Bahan Utama" categories={ingredientCategories.filter((category) => category.tabKey !== 'bumbu')} ingredients={ingredients} onAdd={addIngredient} onRemove={removeIngredient} />
            <IngredientSection title="Bumbu & Ekstra" categories={ingredientCategories.filter((category) => category.tabKey === 'bumbu')} ingredients={ingredients} onAdd={addIngredient} onRemove={removeIngredient} compact />
          </div>
        </main>


        {isModalOpen && (
          <IngredientPicker
            activeTab={activeTab}
            groupedResults={groupedModalResults}
            ingredients={ingredients}
            search={search}
            setActiveTab={setActiveTab}
            setSearch={setSearch}
            onClose={() => setIsModalOpen(false)}
            onAdd={addIngredient}
            onRemove={removeIngredient}
          />
        )}

        <ConflictModal
          conflict={pending?.conflict}
          onCancel={() => setPending(null)}
          onConfirm={() => {
            setIngredients((prev) => [...prev, pending.item])
            setToast(`${capitalizeWords(pending.item)} ditambahkan ke kulkas!`)
            setPending(null)
          }}
        />

        <Toast message={toast} />
      </div>
    </PageTransition>
  )
}

function IngredientSection({ title, categories, ingredients, onAdd, onRemove, compact = false }) {
  return (
    <section>
      <h2 className="mb-3 mt-6 font-headline text-xl font-bold text-primary">{title}</h2>
      <div className="space-y-4">
        {categories.map((category) => (
          <CategoryAccordion key={category.name} category={category} ingredients={ingredients} onAdd={onAdd} onRemove={onRemove} compact={compact} />
        ))}
      </div>
    </section>
  )
}

function CategoryAccordion({ category, ingredients, onAdd, onRemove, compact }) {
  const [open, setOpen] = useState(true)
  const active = category.items.filter((item) => ingredients.includes(item))
  const inactive = category.items.filter((item) => !ingredients.includes(item)).slice(0, 8)

  return (
    <section className="overflow-hidden rounded-[24px] border-[1.5px] border-tertiary-container/10 bg-surface-bright shadow-card">
      <button onClick={() => setOpen((value) => !value)} className="flex w-full items-center justify-between px-6 py-4 text-left transition-colors hover:bg-surface-container/50">
        <div className="flex items-center gap-3">
          <span className="material-symbols-outlined fill text-[20px] text-primary">{category.icon}</span>
          <h3 className="font-headline text-[16px] font-bold text-primary">{category.name}</h3>
          <span className="rounded-full bg-primary-container/10 px-2 py-0.5 text-[11px] font-bold text-primary-container">{active.length}</span>
        </div>
        <span className={['material-symbols-outlined text-outline transition-transform', open ? 'rotate-180' : ''].join(' ')}>expand_more</span>
      </button>

      {open && (
        <div className="px-6 pb-5 pt-1">
          <div className="mb-3 flex flex-wrap gap-2.5">
            {active.length ? active.map((item) => (
              <button
                key={item}
                onClick={() => onRemove(item)}
                className={compact
                  ? 'inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-outline-variant/30 bg-surface px-3 py-1.5 text-[13px] font-bold text-on-surface shadow-sm transition-all hover:border-error hover:bg-error/5 hover:text-error'
                  : 'flex h-28 w-28 flex-col items-center justify-center gap-2 rounded-xl border-[2px] border-primary-container bg-surface px-3 py-4 text-center text-[13px] font-bold leading-tight text-on-surface shadow-md transition-all hover:border-error hover:bg-error/5 hover:text-error'
                }
              >
                {!compact && <span className="material-symbols-outlined text-[32px] text-primary-container">{category.icon}</span>}
                {capitalizeWords(item)}
              </button>
            )) : <p className="text-xs italic text-outline">Kosong.</p>}
          </div>

          <div className="mt-3 border-t border-outline-variant/15 pt-2">
            <h4 className="mb-2 text-[10px] font-bold uppercase tracking-wider text-outline">Tambah Lainnya:</h4>
            <div className="flex flex-wrap gap-2">
              {inactive.map((item) => (
                <button key={item} onClick={() => onAdd(item)} className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-outline-variant/10 bg-surface-container-high/40 px-3 py-1.5 text-[13px] font-medium text-on-surface-variant opacity-70 transition-all hover:border-primary-container hover:bg-primary-container/10 hover:opacity-100">
                  {capitalizeWords(item)}
                  <span className="material-symbols-outlined text-[14px] text-outline">add</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

function IngredientPicker({ activeTab, groupedResults, ingredients, search, setActiveTab, setSearch, onClose, onAdd, onRemove }) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <button className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} aria-label="Tutup modal" />
      <div className="relative z-10 flex max-h-[85vh] w-full max-w-lg flex-col rounded-[28px] border-[1.5px] border-tertiary-container/10 bg-surface-bright p-6 shadow-[0_24px_48px_rgba(0,0,0,0.15)]">
        <div className="mb-2 flex shrink-0 items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-container/10 text-primary">
              <span className="material-symbols-outlined">search</span>
            </div>
            <h3 className="font-headline text-xl font-bold text-primary">Cari dari Ratusan Bahan</h3>
          </div>
          <button onClick={onClose} className="rounded-full p-1.5 text-on-surface-variant transition-colors hover:bg-surface-container">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="relative mb-3 shrink-0">
          <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[20px] text-outline">search</span>
          <input value={search} onChange={(event) => setSearch(event.target.value)} autoFocus className="w-full rounded-xl border-[1.5px] border-outline-variant/50 bg-surface-container-lowest py-3 pl-10 pr-10 outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary" placeholder="Ketik bahan..." />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-outline transition-colors hover:text-primary">
              <span className="material-symbols-outlined text-[20px]">cancel</span>
            </button>
          )}
        </div>

        <div className="mb-2 flex shrink-0 gap-1.5 overflow-x-auto border-b border-outline-variant/15 pb-3 hide-scrollbar">
          {tabs.map((tab) => (
            <button key={tab.key} onClick={() => setActiveTab(tab.key)} className={['whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors', activeTab === tab.key ? 'bg-primary-container text-white shadow-sm' : 'bg-surface-container text-on-surface hover:bg-surface-container-high'].join(' ')}>
              {tab.label}
            </button>
          ))}
        </div>



        <div className="min-h-[220px] flex-1 space-y-3 overflow-y-auto pr-1 hide-scrollbar">
          {Object.keys(groupedResults).length ? Object.entries(groupedResults).map(([letter, rows]) => (
            <div key={letter} className="space-y-1.5">
              <div className="sticky top-0 inline-block rounded-lg bg-surface-container-high/80 px-3 py-1 text-xs font-bold text-primary">{letter}</div>
              <div className="mt-1 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {rows.map(({ item, category }) => {
                  const selected = ingredients.includes(item)
                  return (
                    <button key={item} onClick={() => selected ? onRemove(item) : onAdd(item)} className={['flex w-full items-center justify-between rounded-xl border p-3 text-left transition-all', selected ? 'border-primary-container/20 bg-primary-container/5 text-primary-container' : 'border-outline-variant/20 bg-surface-container-low text-on-surface hover:bg-surface-container-high'].join(' ')}>
                      <span>
                        <span className="block text-sm font-bold">{capitalizeWords(item)}</span>
                        <span className="mt-0.5 block text-[9px] uppercase tracking-wider text-outline">{category}</span>
                      </span>
                      <span className={['material-symbols-outlined text-[18px]', selected ? 'fill text-primary' : 'text-outline'].join(' ')}>{selected ? 'check_circle' : 'add_circle'}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          )) : (
            <div className="py-8 text-center text-on-surface-variant">
              <span className="material-symbols-outlined mb-2 text-[36px] text-outline">sentiment_dissatisfied</span>
              <p className="text-sm font-medium">Bahan tidak ditemukan.</p>
              <p className="mt-1 text-xs text-outline">Coba kata kunci lain atau pilih tab filter kategori di atas.</p>
            </div>
          )}
        </div>

        <div className="mt-3 flex shrink-0 items-center justify-between border-t border-outline-variant/20 pt-3">
          <span className="text-xs font-medium text-on-surface-variant">{ingredients.length} bahan aktif di kulkas</span>
          <button onClick={onClose} className="rounded-full bg-primary px-6 py-3 text-sm font-bold text-white shadow-md transition-all hover:bg-primary/95 active:scale-95">Selesai</button>
        </div>
      </div>
    </div>
  )
}
