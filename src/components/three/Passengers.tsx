/**
 * World-space passengers.
 *  - Story pair: wait at the kerb → hail → board (pickup), ride (journey/fare), exit + pay (drop-off).
 *  - Use-case group: swapped by the selected scenario; boards with scroll.
 *  - Day-in-the-life riders: seated groups shown during the afternoon montage.
 * While waiting/leaving, poses are expressed in the stop's frame; once seated they follow the live vehicle.
 */
import { useMemo } from 'react'
import { anim, vehicleOffset } from '../../animations/animState'
import { groupBoardPaths, seatedPose, seatsFor, storyPaths } from '../../animations/passengerAnimation'
import { dayPassengers, looks, storyPassengers, type LookId } from '../../config/characterConfig'
import { scenarios } from '../../config/scenarioConfig'
import { KERB_X, stops } from '../../config/routeConfig'
import { useAppStore } from '../../store/useAppStore'
import Character, { type CharacterPose } from './characters/Character'
import { smooth } from '../../utils/math'

function liveFrame(p: CharacterPose) {
  p.frameX = anim.vx + vehicleOffset.x
  p.frameZ = anim.vz + vehicleOffset.z
  p.frameRot = anim.vRot
}
const rideSway = () => 0.6 * Math.min(1, anim.speed / 15)

const storyLooks = storyPassengers.map((id) => looks[id])

function StoryPassengers() {
  const ls = storyLooks
  const paths = useMemo(() => storyPaths([ls[0].height, ls[1].height]), [ls])
  return (
    <>
      {ls.map((look, i) => (
        <Character
          key={look.id}
          look={look}
          pose={(p) => {
            if (anim.paxVisible < 0.5) return false
            if (anim.paxExit > 0) {
              paths.exit[i].sample(anim.paxExit, p)
              p.frameX = anim.paxExitX
              p.frameZ = anim.paxExitZ
              if (i === 0) p.phone = anim.paxPay
              return true
            }
            const path = paths.board[i]
            path.sample(anim.paxBoard, p)
            const seated = anim.paxBoard >= path.keys[path.keys.length - 1].p
            if (seated) {
              liveFrame(p)
              p.sway = rideSway()
            } else {
              p.frameX = anim.paxStopX
              p.frameZ = anim.paxStopZ
            }
            if (i === 0) p.hail = anim.paxHail * (1 - smooth(anim.paxBoard / 0.04))
            return true
          }}
        />
      ))}
    </>
  )
}

function UseCasePassengers() {
  const scenarioId = useAppStore((s) => s.scenario)
  const sc = scenarios.find((s) => s.id === scenarioId) ?? scenarios[0]
  const ls = sc.passengers.map((id) => looks[id])
  const heights = ls.map((l) => l.height)
  const key = heights.join(',')
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const paths = useMemo(() => groupBoardPaths(heights), [key])
  return (
    <>
      {ls.map((look, i) => (
        <Character
          key={`${sc.id}-${look.id}-${i}`}
          look={look}
          pose={(p) => {
            if (anim.ucVisible < 0.5) return false
            paths[i].sample(anim.ucBoard, p)
            p.frameX = KERB_X
            p.frameZ = stops.usecase
            if (i === 0) p.hail = (1 - smooth(anim.ucBoard / 0.05)) * 0.9
            return true
          }}
        />
      ))}
    </>
  )
}

function DayRiders({ set, ids }: { set: number; ids: LookId[] }) {
  const seats = seatsFor(ids.length)
  return (
    <>
      {ids.map((id, i) => (
        <Character
          key={id + set}
          look={looks[id]}
          pose={(p) => {
            if (Math.round(anim.daySet) !== set) return false
            seatedPose(p, seats[i], looks[id].height, rideSway())
            liveFrame(p)
            return true
          }}
        />
      ))}
    </>
  )
}

export default function Passengers() {
  return (
    <>
      <StoryPassengers />
      <UseCasePassengers />
      <DayRiders set={1} ids={dayPassengers.office} />
      <DayRiders set={2} ids={dayPassengers.shopping} />
    </>
  )
}
