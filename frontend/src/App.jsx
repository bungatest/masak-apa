import { useEffect, useState } from 'react'
import ArchitectureDiagram from '@/components/architecture/ArchitectureDiagram'
import PageTransition from '@/components/layout/PageTransition'
import ToastDemoPage from '@/pages/demo/ToastDemoPage'
import TransitionDemoPage from '@/pages/demo/TransitionDemoPage'
import FridgePage from '@/pages/fridge/FridgePage'
import HomePage from '@/pages/home/HomePage'
import AddIngredientsPage from '@/pages/onboarding/AddIngredientsPage'
import OnboardingPage from '@/pages/onboarding/OnboardingPage'
import DietPreferencePage from '@/pages/onboarding/DietPreferencePage'
import RecipeDetailPage from '@/pages/recipe/RecipeDetailPage'
import CookingPage from '@/pages/recipe/CookingPage'
import SavedRecipesPage from '@/pages/saved/SavedRecipesPage'
import ProfilePage from '@/pages/profile/ProfilePage'
import LoginPage from '@/pages/auth/LoginPage'
import RegisterPage from '@/pages/auth/RegisterPage'

function App() {
  const pathname = window.location.pathname
  const hash = window.location.hash.replace('#', '')

  const [isLoading, setIsLoading] = useState(() => {
    const isLoggedIn = localStorage.getItem('is_logged_in') === 'true'
    const hasOnboarded = localStorage.getItem('has_onboarded') === 'true'
    
    const isPublicRoute =
      pathname.includes('login') ||
      pathname.includes('register') ||
      pathname.includes('onboarding') ||
      hash === 'login' ||
      hash === 'register' ||
      hash === 'onboarding'

    if (isPublicRoute) return false

    // Belum onboarding → tampilkan onboarding & auth dulu
    if (!hasOnboarded) {
      if (!isLoggedIn) return true
      
      // Jika sudah login tapi belum selesai onboarding, hanya boleh ke /diet atau /tambahbahan
      const isAllowedOnboardingStep =
        pathname.includes('diet') ||
        pathname.includes('tambahbahan') ||
        hash === 'diet' ||
        hash === 'tambahbahan'

      if (!isAllowedOnboardingStep) return true
    }

    // Sudah onboarding tapi belum login → tampilkan login
    if (!isLoggedIn) return true

    return false
  })

  useEffect(() => {
    if (isLoading) {
      const isLoggedIn = localStorage.getItem('is_logged_in') === 'true'
      const hasOnboarded = localStorage.getItem('has_onboarded') === 'true'
      const timer = setTimeout(() => {
        setIsLoading(false)
        if (!hasOnboarded) {
          if (isLoggedIn) {
            window.location.href = '/diet'
          } else {
            window.location.href = '/onboarding'
          }
        } else if (!isLoggedIn) {
          window.location.href = '/login'
        } else {
          window.location.href = '/'
        }
      }, 600)
      return () => clearTimeout(timer)
    }
  }, [isLoading])

  if (isLoading) {
    return (
      <div className="flex h-screen flex-col items-center justify-center bg-surface font-headline text-primary">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-[#1c2b1a]/10 border-l-[#1c2b1a]" />
          <h2 className="text-xl font-bold">Menyiapkan Dapur...</h2>
        </div>
      </div>
    )
  }

  if (pathname.includes('login') || hash === 'login') {
    return <LoginPage />
  }

  if (pathname.includes('register') || hash === 'register') {
    return <RegisterPage />
  }

  if (pathname.includes('onboarding') || hash === 'onboarding') {
    return <OnboardingPage />
  }

  if (pathname.includes('diet') || hash === 'diet') {
    return <DietPreferencePage />
  }

  if (pathname.includes('kulkas') || hash === 'kulkas') {
    return <FridgePage />
  }

  if (pathname.includes('tambahbahan') || hash === 'tambahbahan') {
    return <AddIngredientsPage />
  }

  if (pathname.includes('cooking') || hash === 'cooking') {
    return <CookingPage />
  }

  if (pathname.includes('detail') || hash === 'detail') {
    return <RecipeDetailPage />
  }

  if (pathname.includes('profil') || pathname.includes('profile') || hash === 'profil' || hash === 'profile') {
    return <ProfilePage />
  }

  if (pathname.includes('architecture') || hash === 'architecture') {
    return (
      <PageTransition>
        <main className="min-h-screen bg-background px-margin-mobile py-lg">
          <div className="mx-auto max-w-5xl">
            <ArchitectureDiagram />
          </div>
        </main>
      </PageTransition>
    )
  }

  if (pathname.includes('toast') || hash === 'toast') {
    return <ToastDemoPage />
  }

  if (pathname.includes('transition') || hash === 'transition') {
    return <TransitionDemoPage />
  }

  if (pathname.includes('recipe') || hash === 'recipe') {
    return <SavedRecipesPage />
  }

  return <HomePage />
}

export default App

