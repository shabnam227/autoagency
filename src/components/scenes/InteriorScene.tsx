import { CinematicSection, SceneIndex } from './Section'
import Headline, { FadeIn } from '../ui/Headline'

const features = ['Digital dashboard', 'Ergonomic steering', 'Cushioned seating for 3', 'LED cabin lighting', 'Secure storage', 'Wide-angle visibility']

export default function InteriorScene() {
  return (
    <CinematicSection id="interior" label="Interior">
      <div className="absolute inset-y-0 left-0 w-full bg-gradient-to-r from-ink/70 to-transparent md:w-1/2" />
      <div className="relative mx-auto flex h-full max-w-[1600px] scene-body flex-col justify-end px-5 pb-24 md:justify-center md:px-10 md:pb-0">
        <div className="max-w-lg">
          <SceneIndex id="interior" />
          <Headline lines={['Designed', 'around you.']} accent={[1]} className="text-[clamp(2.4rem,6vw,5.6rem)]" />
          <FadeIn delay={0.15}>
            <p className="mt-5 max-w-sm text-lg text-fg-2">Comfort, control and confidence in every journey.</p>
          </FadeIn>
          <FadeIn delay={0.25}>
            <ul className="mt-8 hidden max-w-sm grid-cols-2 gap-x-6 gap-y-3 text-sm md:grid">
              {features.map((f) => (
                <li key={f} className="flex items-center gap-2 text-fg-2">
                  <span className="h-1 w-1 rounded-full bg-volt" /> {f}
                </li>
              ))}
            </ul>
            <p className="mt-6 text-xs text-fg-2">Select a hotspot to discover interior features.</p>
          </FadeIn>
        </div>
      </div>
    </CinematicSection>
  )
}
