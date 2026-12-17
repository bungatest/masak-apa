import { useState } from 'react'

import PageTransition from '@/components/layout/PageTransition'

const panels = [
  {
    title: 'Kulkas Saya',
    icon: 'kitchen',
    description: 'Transisi masuk halus saat halaman inventaris bahan dibuka.',
  },
  {
    title: 'Tambah Bahan',
    icon: 'add_circle',
    description: 'Modal setup bahan punya animasi scale dan fade seperti HTML lama.',
  },
  {
    title: 'Cooking Mode',
    icon: 'restaurant',
    description: 'Instruksi langkah masak ikut fade setiap step berganti.',
  },
]

export default function TransitionDemoPage() {
  const [index, setIndex] = useState(0)
  const panel = panels[index]

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-margin-mobile">
      <PageTransition key={index}>
        <section className="w-full max-w-lg rounded-[24px] border border-outline-variant/40 bg-surface-container-low p-md">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-white">
            <span className="material-symbols-outlined">{panel.icon}</span>
          </div>
          <h1 className="font-headline text-headline-md text-primary">Page Transition</h1>
          <h2 className="mt-4 font-headline text-xl font-bold text-on-surface">{panel.title}</h2>
          <p className="mt-2 text-sm text-on-surface-variant">{panel.description}</p>
          <button
            onClick={() => setIndex((value) => (value + 1) % panels.length)}
            className="mt-6 rounded-full bg-primary px-6 py-3 text-sm font-bold text-white shadow-fab transition-transform active:scale-95"
          >
            Coba Transisi
          </button>
        </section>
      </PageTransition>
    </main>
  )
}
