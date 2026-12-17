import PageTransition from '@/components/layout/PageTransition'

export default function OnboardingPage() {
  const startJourney = () => {
    window.location.href = '/register'
  }

  return (
    <PageTransition>
      <div className="bg-surface text-on-surface antialiased min-h-screen md:h-screen md:min-h-0 flex flex-col font-body selection:bg-secondary-container selection:text-on-secondary-container overflow-x-hidden">
        <main className="flex-1 flex flex-col w-full relative max-w-md mx-auto md:max-w-7xl md:flex-row shadow-[0_8px_24px_rgba(28,20,9,0.08)] bg-surface border-x-[1.5px] border-outline-variant/20 md:my-0">
          
          {/* Image Section (Top half on mobile, Left half on desktop) */}
          <section className="flex-1 w-full relative min-h-[320px] md:min-h-full">
            <div 
              className="absolute inset-0 w-full h-full bg-cover bg-center md:rounded-r-[2rem]"
              style={{ 
                backgroundImage: `url('https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1600&q=80')` 
              }}
            />
            {/* Gradient Overlay for smooth transition on mobile */}
            <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-surface to-transparent md:hidden"></div>
            {/* Gradient Overlay for smooth transition on desktop */}
            <div className="hidden md:block absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-surface to-transparent"></div>
          </section>

          {/* Content Section (Bottom half on mobile, Right half on desktop) */}
          <section className="shrink-0 flex flex-col justify-end md:justify-center items-center text-center p-margin-mobile md:p-xl md:w-[500px] bg-surface relative z-10 -mt-6 md:mt-0 rounded-t-[2rem] md:rounded-none">
            <div className="w-16 h-1.5 bg-surface-variant rounded-full mb-8 md:hidden"></div> {/* Mobile drag handle visual */}
            
            <div className="flex flex-col items-center w-full max-w-sm mx-auto space-y-md">
              {/* Brand Accent */}
              <div className="w-12 h-12 bg-secondary-container text-on-secondary-container rounded-xl flex items-center justify-center mb-xs transform -rotate-3 border-[1.5px] border-[#3D2E1A]/15 shadow-sm">
                <span className="material-symbols-outlined text-2xl fill">restaurant</span>
              </div>
              
              {/* Text Content */}
              <div className="space-y-unit">
                <h1 className="font-display text-4xl lg:text-5xl font-bold text-on-surface tracking-tight leading-tight">
                  Selamat Datang di MasakApa
                </h1>
                <p className="font-body text-base lg:text-lg text-on-surface-variant mt-sm">
                  Warisan resep nusantara dalam genggaman Anda.
                </p>
              </div>

              {/* Spacer */}
              <div className="h-lg md:h-xl w-full"></div>

              {/* Action Button */}
              <button 
                onClick={startJourney}
                className="w-full group relative flex items-center justify-center gap-unit bg-primary text-on-primary font-label text-sm font-bold py-4 px-8 rounded-[28px] overflow-hidden transition-all duration-300 hover:bg-on-surface active:scale-[0.98] shadow-sm"
                type="button"
              >
                <span className="relative z-10">Mulai Perjalanan</span>
                <span className="material-symbols-outlined text-[20px] relative z-10 group-hover:translate-x-1 transition-transform duration-300">
                  arrow_forward
                </span>
              </button>
            </div>
            
            {/* Safe area spacing at bottom */}
            <div className="h-margin-mobile md:h-0"></div>
          </section>
        </main>
      </div>
    </PageTransition>
  )
}
