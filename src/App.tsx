import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { MotionConfig } from 'framer-motion'
import { useAppStore } from './store/useAppStore'
import { detectTier, hasWebGL } from './utils/device'
import { useLenis } from './hooks/useLenis'
import { useMasterTimeline } from './hooks/useMasterTimeline'
import { playIntro } from './animations/sceneAnimations'
import LoadingScreen from './components/ui/LoadingScreen'
import Navbar from './components/ui/Navbar'
import ScrollProgress from './components/ui/ScrollProgress'
import SceneNavigation from './components/ui/SceneNavigation'
import Cursor from './components/ui/Cursor'
import ScreenFX from './components/ui/ScreenFX'
import InfoPanel from './components/ui/InfoPanel'
import Modal from './components/ui/Modal'
import Footer from './components/ui/Footer'
import { WhatsAppButton, MobileBookBar } from './components/ui/FloatingActions'
import { CanvasBoundary, StaticBackdrop } from './components/ui/StaticFallback'
import { Comparison, Gallery, BookSection, DealersSection, FAQ, ContactSection } from './components/ui/ContentSections'
import HeroScene from './components/scenes/HeroScene'
import AssemblyScene from './components/scenes/AssemblyScene'
import BatteryScene from './components/scenes/BatteryScene'
import InteriorScene from './components/scenes/InteriorScene'
import DriverScene from './components/scenes/DriverScene'
import DrivingScene from './components/scenes/DrivingScene'
import PickupScene from './components/scenes/PickupScene'
import JourneyScene from './components/scenes/JourneyScene'
import FareScene from './components/scenes/FareScene'
import DropoffScene from './components/scenes/DropoffScene'
import UseCasesScene from './components/scenes/UseCasesScene'
import EarningsScene from './components/scenes/EarningsScene'
import DayInLifeScene from './components/scenes/DayInLifeScene'
import NetworkScene from './components/scenes/NetworkScene'
import ChargingScene from './components/scenes/ChargingScene'
import ShowroomScene from './components/scenes/ShowroomScene'
import PerformanceScene from './components/scenes/PerformanceScene'
import SavingsScene from './components/scenes/SavingsScene'
import SustainabilityScene from './components/scenes/SustainabilityScene'
import FinalScene from './components/scenes/FinalScene'

// three.js + R3F are code-split so the DOM site is interactive before the 3D bundle arrives
const SceneManager = lazy(() => import('./components/three/SceneManager'))

export default function App() {
  const container = useRef<HTMLDivElement>(null)
  const loaded = useAppStore((s) => s.loaded)
  const webgl = useAppStore((s) => s.webgl)
  const reduced = useAppStore((s) => s.reducedMotion)
  const canvasReady = useAppStore((s) => s.canvasReady)
  const set = useAppStore((s) => s.set)
  const [fonts, setFonts] = useState(false)

  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)
    const gl = hasWebGL()
    set({ webgl: gl, tier: detectTier(), canvasReady: !gl })
    document.fonts.ready.then(() => setFonts(true))
    const t = window.setTimeout(() => setFonts(true), 2500)
    return () => window.clearTimeout(t)
  }, [set])

  useEffect(() => {
    document.documentElement.style.overflow = loaded ? '' : 'hidden'
  }, [loaded])

  useEffect(() => {
    document.documentElement.classList.toggle('reduced-motion', reduced)
  }, [reduced])

  useLenis(loaded && !reduced)
  useMasterTimeline(container, loaded)

  const onLoaded = useCallback(() => {
    set({ loaded: true })
    playIntro(useAppStore.getState().reducedMotion).eventCallback('onComplete', () => set({ introDone: true }))
  }, [set])

  return (
    <MotionConfig reducedMotion={reduced ? 'always' : 'never'}>
      <div className="grain">
        <LoadingScreen ready={fonts && canvasReady} onDone={onLoaded} />
        {webgl ? (
          <CanvasBoundary>
            <Suspense fallback={null}>
              <SceneManager />
            </Suspense>
          </CanvasBoundary>
        ) : (
          <StaticBackdrop />
        )}
        <ScreenFX />
        <Cursor />
        <ScrollProgress />
        <Navbar />
        <SceneNavigation />
        <InfoPanel />
        <Modal />
        <WhatsAppButton />
        <MobileBookBar />

        <main id="main" className="relative z-10">
          <div ref={container}>
            <HeroScene />
            <AssemblyScene />
            <BatteryScene />
            <InteriorScene />
            <DriverScene />
            <DrivingScene />
            <PickupScene />
            <JourneyScene />
            <FareScene />
            <DropoffScene />
            <UseCasesScene />
            <EarningsScene />
            <DayInLifeScene />
            <ChargingScene />
            <ShowroomScene />
            <PerformanceScene />
            <SavingsScene />
            <NetworkScene />
            <SustainabilityScene />
            <FinalScene />
          </div>
          <div className="relative bg-ink">
            <Comparison />
            <Gallery />
            <BookSection />
            <DealersSection />
            <FAQ />
            <ContactSection />
          </div>
        </main>
        <div className="relative z-10 bg-ink">
          <Footer />
        </div>
      </div>
    </MotionConfig>
  )
}
