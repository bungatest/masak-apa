import { useState } from 'react'

import placeholderRecipe from '@/assets/images/placeholder-recipe.jpg'

export default function RecipeCard({ recipe, isSaved, onSave }) {
  const [imageSrc, setImageSrc] = useState(
    recipe.image_url || placeholderRecipe
  )

  const title = recipe.name || recipe.title || 'Resep Lezat'

  return (
    <article className="overflow-hidden rounded-[32px] bg-surface-container-low shadow-card flex flex-col h-full">
      <div className="relative">
        <img
          src={imageSrc}
          alt={title}
          className="h-[280px] w-full object-cover"
          onError={() => setImageSrc(placeholderRecipe)}
        />

        {/* Match Percentage Badge */}
        {Number.isFinite(Number(recipe.matchPercent)) && (
          <div className="absolute left-sm top-sm inline-flex items-center gap-1.5 rounded-md bg-surface-container-lowest/95 backdrop-blur-sm px-2.5 py-1 text-xs font-bold text-primary shadow-sm">
            <span className="h-2 w-2 rounded-full bg-primary" />
            {Math.round(Number(recipe.matchPercent))}% cocok
          </div>
        )}

        {/* Bookmark */}
        <button
          onClick={onSave}
          className="absolute right-sm top-sm flex h-12 w-12 items-center justify-center rounded-full bg-surface-container-lowest/90 backdrop-blur-sm transition-all hover:scale-105 active:scale-95"
          aria-label="Simpan resep"
        >
          <span className={`material-symbols-outlined text-on-surface ${isSaved ? 'fill text-primary' : ''}`}>
            bookmark
          </span>
        </button>
      </div>

      <div className="flex-1 space-y-sm p-md flex flex-col justify-between">
        <div className="space-y-xs">
          <p className="text-label-md uppercase tracking-[0.12em] text-tertiary">
            {recipe.tagline || (recipe.tags ? recipe.tags.join(' • ') : 'Rekomendasi')}
          </p>

          <h3 className="font-headline text-headline-md text-on-surface font-semibold">
            {title}
          </h3>

          {(recipe.cookTime || recipe.difficulty) && (
            <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-on-surface-variant">
              {recipe.cookTime && (
                <span className="inline-flex items-center gap-1">
                  <span className="material-symbols-outlined text-[15px]">schedule</span>
                  {recipe.cookTime}
                </span>
              )}
              {recipe.difficulty && (
                <span className="inline-flex items-center gap-1">
                  <span className="material-symbols-outlined text-[15px]">signal_cellular_alt</span>
                  {recipe.difficulty}
                </span>
              )}
            </div>
          )}

          {typeof recipe.totalIngredients === 'number' && recipe.totalIngredients > 0 && (
            <p className="text-sm font-bold text-primary">
              {recipe.matchCount} dari {recipe.totalIngredients} bahan tersedia
            </p>
          )}

          {/* Matched Ingredients List */}
          {recipe.matchedIngredients && recipe.matchedIngredients.length > 0 && (
            <div className="mt-3 space-y-1">
              {recipe.matchedIngredients.map((ing, idx) => (
                <div key={idx} className="flex items-center gap-2 text-sm text-green-700 font-medium">
                  <span className="text-green-600 font-bold">✓</span>
                  <span className="capitalize">{ing}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Missing Ingredients List */}
        {recipe.missingIngredients && recipe.missingIngredients.length > 0 && (
          <div className="mt-4 pt-3 border-t border-outline-variant/30">
            <p className="text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-2">Perlu ditambahkan:</p>
            <div className="space-y-1">
              {recipe.missingIngredients.map((ing, idx) => (
                <div key={idx} className="flex items-center gap-2 text-sm text-on-surface-variant">
                  <span className="text-outline font-bold text-lg leading-none">•</span>
                  <span className="capitalize">{ing}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </article>
  )
}