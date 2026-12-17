import { useState } from 'react'

const navItems = [
  { label: 'Beranda', href: '/', icon: 'home' },
  { label: 'Kulkas Saya', href: '/kulkas', icon: 'kitchen' },
  { label: 'Resep Saya', href: '/recipe', icon: 'menu_book' },
]

const initialNotifications = [
  {
    id: 'fridge',
    icon: 'kitchen',
    title: 'Kulkas siap dipakai',
    body: 'Pilih bahan di Beranda untuk menemukan resep yang paling cocok.',
    unread: true,
  },
  {
    id: 'review',
    icon: 'star',
    title: 'Rating membantu rekomendasi',
    body: 'Nilai resep setelah melihat detail agar rekomendasi makin akurat.',
    unread: true,
  },
]

export default function AppNavigation({ active = 'beranda' }) {
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [notifications, setNotifications] = useState(initialNotifications)
  const hasUnread = notifications.some((item) => item.unread)

  const markAllRead = () => {
    setNotifications((prev) => prev.map((item) => ({ ...item, unread: false })))
  }

  return (
    <>
      <nav className="sticky top-0 z-50 border-b border-secondary/10 bg-surface/80 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-margin-mobile md:px-margin-desktop">
          <div className="flex h-16 items-center justify-between md:h-20">
            <a href="/" className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-white">
                <span className="material-symbols-outlined text-[20px]">restaurant</span>
              </span>
              <span className="font-headline text-xl font-bold text-primary">MasakApa</span>
            </a>

            <div className="hidden items-center gap-8 md:flex">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className={[
                    'font-label text-[14px] transition-colors',
                    active === item.label.toLowerCase().split(' ')[0]
                      ? 'border-b-2 border-primary pb-1 font-bold text-primary'
                      : 'text-on-surface-variant hover:text-primary',
                  ].join(' ')}
                >
                  {item.label}
                </a>
              ))}
            </div>
          </div>
        </div>
      </nav>

      <nav className="fixed bottom-0 z-50 w-full border-t border-outline-variant/30 bg-surface/90 shadow-[0_-4px_24px_rgba(28,20,9,0.05)] backdrop-blur-md md:hidden">
        <div className="flex items-center justify-around px-2 pb-3 pt-2">
          {navItems.concat({ label: 'Profil', href: '/profil', icon: 'person' }).map((item) => {
            const isActive = active === item.label.toLowerCase().split(' ')[0]

            return (
              <a
                key={item.href}
                href={item.href}
                className={[
                  'flex w-16 flex-col items-center justify-center transition-colors',
                  isActive ? 'text-primary' : 'text-on-surface-variant hover:text-primary',
                ].join(' ')}
              >
                <div className={['mb-1 flex h-8 w-14 items-center justify-center rounded-full', isActive ? 'bg-primary-container/10' : ''].join(' ')}>
                  <span className={['material-symbols-outlined', isActive ? 'fill' : ''].join(' ')}>{item.icon}</span>
                </div>
                <span className="font-label text-[10px] font-bold">{item.label.replace(' Saya', '')}</span>
              </a>
            )
          })}
        </div>
      </nav>
    </>
  )
}
