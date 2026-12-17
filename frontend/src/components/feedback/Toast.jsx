export default function Toast({ message }) {
  return (
    <div
      className={[
        'fixed bottom-24 left-1/2 z-[100] flex -translate-x-1/2 items-center gap-2 rounded-full bg-primary px-5 py-3 text-xs font-bold text-white shadow-lg transition-all duration-300',
        message ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0 pointer-events-none',
      ].join(' ')}
    >
      <span className="material-symbols-outlined text-[16px]">check_circle</span>
      <span>{message || 'Berhasil!'}</span>
    </div>
  )
}
