import { CinematicSection, SceneIndex } from './Section'
import Headline from '../ui/Headline'
import VehicleCustomizer from '../ui/VehicleCustomizer'
import { useAppStore } from '../../store/useAppStore'
import { VehicleSide } from '../ui/VehicleSVG'
import { paintColors } from '../../config/vehicleConfig'

export default function ShowroomScene() {
  const webgl = useAppStore((s) => s.webgl)
  const paint = useAppStore((s) => s.paint)
  return (
    <CinematicSection id="customize" label="Vehicle customizer">
      <div className="mx-auto flex h-full max-w-[1600px] scene-body flex-col justify-between gap-4 px-5 pb-20 pt-24 md:flex-row md:items-end md:px-10 md:pb-12">
        <div className="max-w-md md:self-start md:pt-10">
          <SceneIndex id="customize" />
          <Headline lines={['Your vehicle.', 'Your style.']} accent={[1]} className="text-[clamp(2.2rem,5.2vw,4.8rem)]" />
        </div>
        {!webgl && <VehicleSide color={paintColors.find((c) => c.id === paint)!.hex} className="mx-auto w-full max-w-xl" />}
        <VehicleCustomizer webgl={webgl} />
      </div>
    </CinematicSection>
  )
}
