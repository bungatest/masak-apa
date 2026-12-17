export default function RecipeDetailTabs({
  activeTab,
  onChange,
}) {
  const tabs = ['info', 'ingredients', 'steps']

  return (
    <div className="flex rounded-chip bg-surface-container p-1">
      {tabs.map((tab) => (
        <button
          key={tab}
          onClick={() => onChange(tab)}
          className={[
            'flex-1 rounded-chip px-sm py-xs text-label-md capitalize transition-colors',
            activeTab === tab
              ? 'bg-primary text-on-primary'
              : 'text-on-surface-variant',
          ].join(' ')}
        >
          {tab === 'info' && 'Info'}
          {tab === 'ingredients' && 'Bahan'}
          {tab === 'steps' && 'Langkah'}
        </button>
      ))}
    </div>
  )
}