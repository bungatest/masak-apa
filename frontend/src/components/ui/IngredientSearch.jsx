import { useState } from 'react'

export default function IngredientSearch() {
  const [inputValue, setInputValue] = useState('')
  const [selectedIngredients, setSelectedIngredients] = useState([
    'Ayam',
    'Bawang Putih',
  ])

  const handleKeyDown = (event) => {
    if (event.key !== 'Enter') return

    const value = inputValue.trim()

    if (!value) return

    if (selectedIngredients.includes(value)) {
      setInputValue('')
      return
    }

    setSelectedIngredients((prev) => [...prev, value])
    setInputValue('')
  }

  const removeIngredient = (ingredient) => {
    setSelectedIngredients((prev) =>
      prev.filter((item) => item !== ingredient)
    )
  }

  return (
    <div className="space-y-sm">
      <div className="rounded-[28px] border border-outline-variant bg-surface-container-low px-md py-sm">
        <input
          type="text"
          value={inputValue}
          placeholder="Cari resep ayam, nasi goreng, dll..."
          onChange={(event) => setInputValue(event.target.value)}
          onKeyDown={handleKeyDown}
          className="w-full bg-transparent outline-none"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {selectedIngredients.map((ingredient) => (
          <button
            key={ingredient}
            onClick={() => removeIngredient(ingredient)}
            className="flex items-center gap-1 rounded-chip bg-secondary-container px-3 py-2 text-label-md text-on-secondary-container"
          >
            {ingredient}

            <span className="material-symbols-outlined text-[18px]">
              close
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}