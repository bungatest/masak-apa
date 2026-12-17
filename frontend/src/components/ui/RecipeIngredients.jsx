export default function RecipeIngredients({
  ingredients,
}) {
  return (
    <div className="overflow-hidden rounded-[24px] bg-surface-container-low">
      <div className="p-md">
        <h2 className="flex items-center gap-2 font-headline text-headline-sm text-on-surface">
          <span className="material-symbols-outlined">
            grocery
          </span>

          Bahan-bahan
        </h2>
      </div>

      <div>
        {ingredients.map((ingredient, index) => (
          <div key={index}>
            <div className="flex items-center justify-between px-md py-md">
              <div className="flex items-center gap-sm">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-surface-container-high font-semibold text-on-surface">
                  {index + 1}
                </div>

                <span className="text-body-md text-on-surface">
                  {ingredient.name}
                </span>
              </div>

              <span className="font-medium text-on-surface">
                {ingredient.qty} {ingredient.unit}
              </span>
            </div>

            {index < ingredients.length - 1 && (
              <div className="mx-md border-b border-outline-variant" />
            )}
          </div>
        ))}
      </div>
    </div>
  )
}