export default function ConflictModal({ conflict, onCancel, onConfirm }) {
  if (!conflict) return null

  const title = {
    halal: 'Konflik Diet Halal',
    gluten: 'Konflik Bebas Gluten',
    allergy: 'Peringatan Alergi Makanan',
  }[conflict.type] || 'Konflik Preferensi'

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <button className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onCancel} aria-label="Tutup" />
      <div className="relative z-10 flex w-full max-w-sm flex-col items-center rounded-[28px] border border-[#E94A47]/20 bg-surface-bright p-6 text-center shadow-[0_24px_48px_rgba(0,0,0,0.2)]">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#FEE2E2] text-[#E94A47]">
          <span className="material-symbols-outlined fill text-[32px]">warning</span>
        </div>
        <h3 className="mb-2 font-headline text-lg font-bold text-primary">{title}</h3>
        <p className="mb-6 text-xs leading-relaxed text-on-surface-variant">{conflict.message}</p>
        <div className="flex w-full gap-3">
          <button onClick={onCancel} className="flex-1 rounded-full border border-outline-variant py-3 text-sm font-bold text-on-surface transition-colors hover:bg-surface-container">
            Batal
          </button>
          <button onClick={onConfirm} className="flex-1 rounded-full bg-[#E94A47] py-3 text-sm font-bold text-white shadow-md transition-colors hover:bg-[#D93835]">
            Tetap Tambah
          </button>
        </div>
      </div>
    </div>
  )
}
