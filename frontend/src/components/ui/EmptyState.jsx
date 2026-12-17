export default function EmptyState({
  title,
  description,
}) {
  return (
    <div className="flex flex-col items-center justify-center px-md py-xl text-center">
      <div className="mb-md flex h-20 w-20 items-center justify-center rounded-full bg-surface-container">
        <span className="material-symbols-outlined text-[40px] text-on-surface-variant">
          restaurant
        </span>
      </div>

      <h2 className="font-headline text-headline-sm text-on-surface">
        {title}
      </h2>

      <p className="mt-xs max-w-md text-body-md text-on-surface-variant">
        {description}
      </p>
    </div>
  )
}