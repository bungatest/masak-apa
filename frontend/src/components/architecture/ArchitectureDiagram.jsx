const nodes = [
  { title: 'HTML Legacy', subtitle: 'kulkas, tambahbahan, cooking', icon: 'description' },
  { title: 'React Pages', subtitle: 'state, props, reusable views', icon: 'view_quilt' },
  { title: 'Shared Data', subtitle: 'ingredients + cooking recipes', icon: 'database' },
  { title: 'LocalStorage', subtitle: 'kulkas, onboarding, rating', icon: 'save' },
]

export default function ArchitectureDiagram() {
  return (
    <section className="rounded-[24px] border border-outline-variant/40 bg-surface-container-low p-md">
      <div className="mb-md flex items-center justify-between gap-4">
        <div>
          <h2 className="font-headline text-headline-sm text-primary">Architecture Diagram</h2>
          <p className="text-sm text-on-surface-variant">Migrasi HTML lama ke frontend JSX MasakApa.</p>
        </div>
        <span className="material-symbols-outlined text-primary">account_tree</span>
      </div>

      <div className="grid gap-3 md:grid-cols-4">
        {nodes.map((node, index) => (
          <div key={node.title} className="relative rounded-xl border border-outline-variant/30 bg-surface px-4 py-4">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-primary-container text-white">
              <span className="material-symbols-outlined text-[20px]">{node.icon}</span>
            </div>
            <h3 className="font-headline text-sm font-bold text-primary">{node.title}</h3>
            <p className="mt-1 text-xs text-on-surface-variant">{node.subtitle}</p>
            {index < nodes.length - 1 && (
              <span className="material-symbols-outlined absolute -right-5 top-1/2 hidden -translate-y-1/2 text-outline md:block">arrow_forward</span>
            )}
          </div>
        ))}
      </div>
    </section>
  )
}
