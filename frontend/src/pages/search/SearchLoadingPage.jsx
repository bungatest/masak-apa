import RecipeCardSkeleton from '@/components/ui/RecipeCardSkeleton'

export default function SearchLoadingPage() {
  return (
    <main className="min-h-screen bg-background px-margin-mobile py-lg">
      <section className="mx-auto flex max-w-[720px] flex-col gap-md">
        {Array.from({ length: 5 }).map((_, index) => (
          <RecipeCardSkeleton
            key={index}
          />
        ))}
      </section>
    </main>
  )
}