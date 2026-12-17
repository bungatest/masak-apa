export default function RecipeCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-[32px] bg-surface-container-low shadow-card">
      <div className="h-[280px] animate-pulse bg-surface-container-high" />

      <div className="space-y-sm p-md">
        <div className="h-4 w-24 animate-pulse rounded bg-surface-container-high" />

        <div className="h-8 w-3/4 animate-pulse rounded bg-surface-container-high" />

        <div className="h-8 w-1/2 animate-pulse rounded bg-surface-container-high" />
      </div>
    </div>
  )
}