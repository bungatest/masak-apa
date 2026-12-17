export default function RecipeInfo({
  description,
}) {
  return (
    <div className="rounded-[24px] border border-outline-variant bg-surface-container-lowest p-lg">
      <h2 className="font-headline text-headline-md text-on-surface">
        Tentang Resep Ini
      </h2>

      <p className="mt-md text-body-lg leading-relaxed text-on-surface-variant">
        {description}
      </p>
    </div>
  )
}