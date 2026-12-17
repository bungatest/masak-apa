import { useEffect, useState } from 'react'
import AppNavigation from '@/components/layout/AppNavigation'
import PageTransition from '@/components/layout/PageTransition'
import Toast from '@/components/feedback/Toast'

const DIET_LABELS = {
  halalOnly: 'Halal Only',
  vegetarian: 'Vegetarian',
  glutenFree: 'Bebas Gluten',
}
const DIET_DESC = {
  halalOnly: 'Sembunyikan resep dengan bahan non-halal.',
  vegetarian: 'Hanya tampilkan resep tanpa daging.',
  glutenFree: 'Hindari bahan yang mengandung gluten.',
}

function capitalizeWords(str) {
  return str.replace(/\b\w/g, (c) => c.toUpperCase())
}

export default function ProfilePage() {
  const isOnboarding = localStorage.getItem('has_onboarded') !== 'true'

  const [userName, setUserName] = useState('')
  const [diet, setDiet] = useState({ halalOnly: false, vegetarian: false, glutenFree: false })
  const [allergies, setAllergies] = useState([])
  const [allergyInput, setAllergyInput] = useState('')
  const [reviews, setReviews] = useState([])
  const [toast, setToast] = useState('')
  const [ratingModal, setRatingModal] = useState(null) // { recipeId, recipeName, rating }
  const [editRating, setEditRating] = useState(0)

  useEffect(() => {
    setUserName(localStorage.getItem('user_name') || '')
    try { setDiet(JSON.parse(localStorage.getItem('user_diet')) || { halalOnly: false, vegetarian: false, glutenFree: false }) } catch {}
    try { const a = JSON.parse(localStorage.getItem('user_allergies')); setAllergies(Array.isArray(a) ? a : ['cabai', 'kacang tanah']) } catch { setAllergies(['cabai', 'kacang tanah']) }
    try { const r = JSON.parse(localStorage.getItem('user_reviews')); setReviews(Array.isArray(r) ? r : []) } catch {}
  }, [])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 1800)
    return () => clearTimeout(t)
  }, [toast])

  const handleNameChange = (v) => {
    setUserName(v)
    localStorage.setItem('user_name', v)
  }

  const toggleDiet = (key) => {
    const next = { ...diet, [key]: !diet[key] }
    setDiet(next)
    localStorage.setItem('user_diet', JSON.stringify(next))
    setToast(DIET_LABELS[key] + ' diperbarui!')
  }

  const addAllergy = () => {
    const val = allergyInput.trim().toLowerCase()
    if (!val) return
    if (allergies.includes(val)) { setToast(`"${capitalizeWords(val)}" sudah ada.`); setAllergyInput(''); return }
    const next = [...allergies, val]
    setAllergies(next)
    localStorage.setItem('user_allergies', JSON.stringify(next))
    setToast(`"${capitalizeWords(val)}" ditambahkan!`)
    setAllergyInput('')
  }

  const removeAllergy = (item) => {
    const next = allergies.filter((a) => a !== item)
    setAllergies(next)
    localStorage.setItem('user_allergies', JSON.stringify(next))
    setToast(`"${capitalizeWords(item)}" dihapus.`)
  }

  const openModal = (review) => {
    setRatingModal(review)
    setEditRating(review.rating)
  }

  const saveRating = () => {
    const updated = reviews.map((r) => r.recipeId === ratingModal.recipeId ? { ...r, rating: editRating } : r)
    setReviews(updated)
    localStorage.setItem('user_reviews', JSON.stringify(updated))
    setToast('Penilaian berhasil diubah.')
    setRatingModal(null)
  }

  const deleteRating = () => {
    const updated = reviews.filter((r) => r.recipeId !== ratingModal.recipeId)
    setReviews(updated)
    localStorage.setItem('user_reviews', JSON.stringify(updated))
    setToast('Penilaian dihapus.')
    setRatingModal(null)
  }

  const handleContinue = () => {
    window.location.href = '/tambahbahan'
  }

  return (
    <PageTransition>
      <div className="min-h-screen bg-surface pb-32 text-on-surface md:pb-8 flex flex-col">

        {/* Navigation */}
        {isOnboarding ? (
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
                  <span>Langkah 1 dari 2</span>
                </div>
              </div>
            </div>
          </nav>
        ) : (
          <AppNavigation active="profil" />
        )}

        <main className="flex-1 p-margin-mobile md:p-margin-desktop w-full max-w-4xl mx-auto mt-6">

          {/* Onboarding Banner */}
          {isOnboarding && (
            <div className="bg-secondary-container/30 border border-secondary-container/50 rounded-[20px] p-5 mb-8 flex items-center gap-4">
              <div className="w-12 h-12 bg-primary-container text-white rounded-xl flex items-center justify-center shrink-0 shadow-md">
                <span className="material-symbols-outlined fill text-2xl text-secondary-fixed">favorite</span>
              </div>
              <div>
                <h3 className="font-bold font-headline text-primary text-base">Atur Preferensi Diet & Alergi</h3>
                <p className="text-xs text-on-surface-variant leading-relaxed">Kami akan memfilter resep nusantara yang cocok dengan kebutuhan tubuhmu.</p>
              </div>
            </div>
          )}

          {/* Profile Header */}
          {!isOnboarding && (
            <div className="flex items-center gap-5 mb-10">
              <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-outline-variant/30 shadow-md">
                <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80" alt="Avatar" className="w-full h-full object-cover" />
              </div>
              <div>
                <h1 className="font-headline text-3xl font-bold text-primary">Profil</h1>
                <p className="text-on-surface-variant">Atur preferensi memasak dan identitas dapurmu.</p>
              </div>
            </div>
          )}

          <div className="space-y-8">

            {/* Identitas Dapur */}
            <section className="bg-surface-bright rounded-[24px] p-6 md:p-8 shadow-card border-[1.5px] border-tertiary-container/10">
              <div className="flex items-center gap-3 mb-6">
                <span className="material-symbols-outlined text-primary text-[24px]">person</span>
                <h2 className="font-headline font-bold text-xl text-primary">Identitas Dapur</h2>
              </div>
              <div className="space-y-4 max-w-xl">
                <div>
                  <label htmlFor="username-input" className="block text-sm font-bold text-primary mb-2 font-label">Nama Panggilan Anda</label>
                  <input
                    id="username-input"
                    type="text"
                    value={userName}
                    onChange={(e) => handleNameChange(e.target.value)}
                    placeholder="Masukkan nama Anda (mis. Bunga)..."
                    className="block w-full px-4 py-3 bg-surface-container-lowest border-[1.5px] border-outline-variant/50 rounded-xl leading-5 placeholder-outline focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all font-body shadow-sm"
                  />
                  <p className="text-xs text-on-surface-variant mt-2 leading-relaxed">Nama ini akan digunakan untuk menyapa Anda di halaman Beranda.</p>
                </div>
              </div>
            </section>

            {/* Preferensi Diet */}
            <section className="bg-surface-bright rounded-[24px] p-6 md:p-8 shadow-card border-[1.5px] border-tertiary-container/10">
              <div className="flex items-center gap-3 mb-6">
                <span className="material-symbols-outlined text-primary text-[24px]">restaurant</span>
                <h2 className="font-headline font-bold text-xl text-primary">Preferensi Diet</h2>
              </div>
              <div className="divide-y divide-outline-variant/30">
                {Object.keys(DIET_LABELS).map((key) => (
                  <div key={key} className="flex justify-between items-center py-4 first:pt-0 last:pb-0">
                    <div>
                      <h3 className="font-headline font-bold text-[16px] text-primary">{DIET_LABELS[key]}</h3>
                      <p className="text-xs text-on-surface-variant mt-0.5">{DIET_DESC[key]}</p>
                    </div>
                    <button
                      onClick={() => toggleDiet(key)}
                      role="switch"
                      aria-checked={diet[key]}
                      className={['relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none', diet[key] ? 'bg-primary-container' : 'bg-surface-container-high'].join(' ')}
                    >
                      <span className={['pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out', diet[key] ? 'translate-x-5' : 'translate-x-0'].join(' ')} />
                    </button>
                  </div>
                ))}
              </div>
            </section>

            {/* Alergi & Pantangan */}
            <section className="bg-surface-bright rounded-[24px] p-6 md:p-8 shadow-card border-[1.5px] border-tertiary-container/10">
              <div className="flex items-center gap-3 mb-4">
                <span className="material-symbols-outlined text-primary text-[24px]">warning</span>
                <h2 className="font-headline font-bold text-xl text-primary">Alergi & Pantangan</h2>
              </div>
              <p className="text-xs text-on-surface-variant mb-6 leading-relaxed">Tambahkan bahan yang ingin Anda hindari. Resep dengan bahan ini akan ditandai peringatan.</p>
              <div className="relative flex items-center mb-6 max-w-xl">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <span className="material-symbols-outlined text-outline text-[20px]">search</span>
                </div>
                <input
                  type="text"
                  value={allergyInput}
                  onChange={(e) => setAllergyInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addAllergy()}
                  placeholder="Ketik nama bahan (mis. Kacang, Seafood)..."
                  className="block w-full pl-11 pr-24 py-3 bg-surface-container-lowest border-[1.5px] border-outline-variant/50 rounded-xl leading-5 placeholder-outline focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors font-body shadow-sm"
                />
                <button
                  onClick={addAllergy}
                  className="absolute right-2 bg-primary text-white font-bold text-xs py-2 px-5 rounded-lg hover:bg-primary/90 transition-colors active:scale-95"
                >
                  Tambah
                </button>
              </div>
              <div className="flex flex-wrap gap-3">
                {allergies.map((item) => (
                  <div key={item} className="inline-flex items-center gap-1.5 bg-red-50 text-red-700 border border-red-200/50 px-4 py-2 rounded-full font-label text-sm shadow-sm">
                    <span className="font-bold">{capitalizeWords(item)}</span>
                    <button onClick={() => removeAllergy(item)} className="flex items-center justify-center hover:bg-red-200/60 rounded-full w-5 h-5 transition-colors">
                      <span className="material-symbols-outlined text-[14px]">close</span>
                    </button>
                  </div>
                ))}
              </div>
            </section>

            {/* Riwayat Ulasan — only in normal mode */}
            {!isOnboarding && (
              <section className="bg-surface-bright rounded-[24px] p-6 md:p-8 shadow-card border-[1.5px] border-tertiary-container/10">
                <div className="flex items-center gap-3 mb-4">
                  <span className="material-symbols-outlined text-primary text-[24px]">history</span>
                  <h2 className="font-headline font-bold text-xl text-primary">Riwayat Ulasan</h2>
                </div>
                <p className="text-xs text-on-surface-variant mb-6 leading-relaxed">Catatan penilaian yang pernah Anda berikan setelah memasak.</p>
                {reviews.length === 0 ? (
                  <div className="p-6 text-center border-2 border-dashed border-outline-variant/30 rounded-2xl bg-surface-container-lowest">
                    <span className="material-symbols-outlined text-outline-variant text-[32px] mb-2 block">menu_book</span>
                    <p className="text-sm font-label text-on-surface-variant">Belum ada riwayat masakan.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {reviews.map((review) => {
                      const dateStr = new Date(review.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
                      return (
                        <button
                          key={review.recipeId}
                          onClick={() => openModal(review)}
                          className="w-full flex justify-between items-center bg-surface-container-lowest border border-outline-variant/30 p-4 rounded-2xl cursor-pointer hover:bg-surface-container-low transition-colors text-left"
                        >
                          <div>
                            <h4 className="font-bold text-sm text-primary font-headline mb-1">{review.recipeName}</h4>
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-on-surface-variant font-label">{dateStr}</span>
                              <div className="flex items-center">
                                {[1,2,3,4,5].map((s) => (
                                  <span key={s} className={['material-symbols-outlined text-[14px]', s <= review.rating ? 'fill text-[#F59E0B]' : 'text-outline-variant'].join(' ')}>star</span>
                                ))}
                              </div>
                            </div>
                          </div>
                          <span className="material-symbols-outlined text-outline-variant">chevron_right</span>
                        </button>
                      )
                    })}
                  </div>
                )}
              </section>
            )}

            {/* Onboarding Continue Button */}
            {isOnboarding && (
              <div className="mt-10 mb-6 flex justify-end">
                <button
                  onClick={handleContinue}
                  className="w-full sm:w-auto bg-primary text-white font-bold font-label py-4 px-8 rounded-full hover:bg-primary/95 transition-all active:scale-95 flex items-center justify-center gap-2 shadow-lg"
                >
                  <span>Lanjut ke Isi Kulkas</span>
                  <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
                </button>
              </div>
            )}
          </div>
        </main>

        {/* Bottom Nav — only in normal mode */}
        {!isOnboarding && (
          <nav className="md:hidden fixed bottom-0 w-full z-50 bg-surface/90 backdrop-blur-md border-t border-outline-variant/30 pb-safe shadow-[0_-4px_24px_rgba(28,20,9,0.05)]">
            <div className="flex justify-around items-center px-2 pb-3 pt-2">
              {[
                { href: '/', icon: 'home', label: 'Beranda' },
                { href: '/kulkas', icon: 'kitchen', label: 'Kulkas' },
                { href: '/recipe', icon: 'menu_book', label: 'Resep' },
                { href: '/profil', icon: 'person', label: 'Profil', active: true },
              ].map((item) => (
                <a key={item.href} href={item.href} className={['flex flex-col items-center justify-center w-16 group transition-colors', item.active ? 'text-primary' : 'text-on-surface-variant hover:text-primary'].join(' ')}>
                  <div className={['w-14 h-8 rounded-full flex items-center justify-center mb-1', item.active ? 'bg-primary-container/10' : ''].join(' ')}>
                    <span className={['material-symbols-outlined', item.active ? 'fill' : ''].join(' ')}>{item.icon}</span>
                  </div>
                  <span className={['text-[10px] font-label', item.active ? 'font-bold' : 'font-medium'].join(' ')}>{item.label}</span>
                </a>
              ))}
            </div>
          </nav>
        )}

        {/* Rating Edit Modal */}
        {ratingModal && (
          <div className="fixed inset-0 z-[100] bg-primary/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-surface-bright rounded-[28px] max-w-sm w-full p-6 text-center shadow-2xl relative">
              <button className="absolute top-4 right-4 text-on-surface-variant hover:text-primary" onClick={() => setRatingModal(null)}>
                <span className="material-symbols-outlined">close</span>
              </button>
              <h3 className="font-headline text-xl font-bold text-primary mb-4">Ubah Penilaianmu</h3>
              <p className="text-xs text-on-surface-variant mb-4">{ratingModal.recipeName}</p>
              <div className="flex justify-center gap-2 mb-6">
                {[1,2,3,4,5].map((s) => (
                  <span
                    key={s}
                    onClick={() => setEditRating(s)}
                    className={['material-symbols-outlined text-[36px] cursor-pointer transition-colors', s <= editRating ? 'text-[#F59E0B]' : 'text-outline-variant hover:text-[#F59E0B]'].join(' ')}
                    style={{ fontVariationSettings: s <= editRating ? "'FILL' 1" : "'FILL' 0" }}
                  >
                    star
                  </span>
                ))}
              </div>
              <button onClick={saveRating} className="w-full bg-primary text-white py-3 rounded-full font-bold text-sm mb-3">Simpan Perubahan</button>
              <button onClick={deleteRating} className="w-full text-error font-bold text-xs hover:underline">Hapus Penilaian</button>
            </div>
          </div>
        )}

        <Toast message={toast} />
      </div>
    </PageTransition>
  )
}
