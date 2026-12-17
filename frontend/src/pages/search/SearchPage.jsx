import { useState } from 'react'
import IngredientSearch from '@/components/ui/IngredientSearch'

export default function SearchPage() {



  return (
    <main className="min-h-screen bg-background">
      <section className="mx-auto flex max-w-[720px] flex-col gap-lg px-margin-mobile py-lg">
        <div>
          <h1 className="font-display text-headline-lg text-on-surface">
            Mau masak apa hari ini?
          </h1>

          <p className="mt-xs text-body-md text-on-surface-variant">
            Temukan resep dari bahan yang ada di kulkas Anda.
          </p>
        </div>


        <IngredientSearch />
      </section>
    </main>
  )
}