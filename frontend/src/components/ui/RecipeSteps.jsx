export default function RecipeSteps({
  steps,
}) {
  return (
    <div className="overflow-hidden rounded-[24px] bg-surface-container-low">
      <div className="p-md">
        <h2 className="flex items-center gap-2 font-headline text-headline-sm text-on-surface">
          <span className="material-symbols-outlined">
            format_list_numbered
          </span>

          Langkah Memasak
        </h2>
      </div>

      <div className="px-md pb-md">
        {steps.map((step, index) => (
          <div
            key={index}
            className="flex gap-md"
          >
            {/* Timeline */}
            <div className="flex flex-col items-center">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary text-lg font-bold text-on-primary">
                {index + 1}
              </div>

              {index < steps.length - 1 && (
                <div className="flex flex-col items-center">
                    <div className="mt-3 h-16 w-px bg-outline-variant" />
                    <div className="h-4" />
                </div>
              )}
            </div>

            {/* Step Content */}
            <div className="flex-1 pb-xl pt-1">
              <p className="text-body-lg leading-relaxed text-on-surface">
                {step}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}