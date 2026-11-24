# NOVA E3 — Electric Auto-Rickshaw 3D Experience

A scroll-driven 3D product site for a three-wheel electric auto-rickshaw, built with React, Vite, TypeScript, Three.js, React Three Fiber, GSAP ScrollTrigger and Lenis.

> **Placeholders:** the brand (NOVA Mobility / NOVA E3), contact details, specifications, warranty terms, charging data and brochure are **demonstration placeholders**. The 3D vehicle and driver are **procedural stand-ins**: stylised and physically shaded, but **not photorealistic production assets**. Forms run in **demo mode** (nothing is submitted) until a backend is configured.

## Quick start

```bash
npm install
cp .env.example .env        # optional: configure API / WhatsApp
npm run dev                 # http://localhost:5173
npm run build               # type-check + production build into dist/
npm run preview             # serve the production build locally
```

Requires Node 18+ (tested on Node 24).

## What's inside

A scroll-controlled 3D film in 20 scenes, all on one persistent canvas and one master timeline (scrolling up reverses everything exactly).

| # | Scene | Scroll-driven behaviour |
|---|-------|-------------------------|
| 01 | Reveal | Timed intro (particles → silhouette → LEDs → ground light → camera dolly), then scroll approach and rotation, plus mouse parallax on desktop |
| 02 | Assembly | 24 named components explode, float with labels, then reassemble one at a time in engineering order with join sparks; a live "components in place" counter |
| 03 | Technology | X-ray body, battery cells, energy flowing battery → controller → motor → wheels, spinning rotor, 7 hotspots, spec counters |
| 04 | Interior | Camera moves into the driver's view, the digital dashboard boots (canvas-rendered), cabin lighting, 7 hotspots |
| 05 | Driver | Rigged placeholder driver walks over, crouches under the canopy, sits and grips the handlebar; dashboard, headlights and motor start up |
| 06 | Drive | Daytime city drive: wheels turn with distance, suspension bob, traffic, pedestrians, 4 camera angles, illustrative HUD |
| 07 | **Pickup** | Two passengers wait at a bus stop; one hails; the auto approaches, the driver turns to look, it brakes, indicates, pulls in to the kerb; passengers walk over, board one at a time (crouching under the canopy, never through the body) and sit; the driver checks over his shoulder; the trip starts. Animated trip status (Finding an auto → Trip started) |
| 08 | **Journey & comfort** | Front, rear, side-tracking, passenger-cabin, driver's-eye and aerial views; braking for a red light while cross traffic passes; 7 clickable comfort hotspots; smooth electric acceleration; a gentle lane change; seated passenger sway |
| 09 | **Fare comparison** | NOVA E3 and a generic conventional auto drive the same route side by side; floating 3D fare and distance counters; final comparison (₹100 vs ₹70, ₹30 / 30% — illustrative) and a subtle green spotlight on the EV |
| 10 | **Drop-off & payment** | Slows, indicates, stops at the kerb; passengers step out (near seat first); one pays at the driver's side while an animated phone walks through trip summary → method (Cash / UPI / Wallet / QR, selectable) → processing → success. Visual demonstration only |
| 11 | **Use cases** | 7 selectable scenarios (office commuters, students, families, shopping, seniors, first/last mile, short hops). Selecting one swaps the 3D passengers (child, senior with cane, shoppers with bags…), the pickup landmark (metro, campus, mall, clinic, market, offices, residential), distance, demo fare and benefits; passengers board with scroll |
| 12 | **Driver earnings** | Driver stands beside the auto while animated 3D bars and floating labels compare gross, energy cost and earnings after energy (₹1,200 / ₹350 vs ₹100 → +₹250/day, +₹6,500/month — illustrative, energy costs only); button to the earnings calculator |
| 13 | **A day in the life** | Morning (walk to the auto, dashboard check, start), afternoon (office riders, then shoppers, with live trip/passenger/km/fare counters), evening (sunset → dusk, final trip, heads to charge); daily summary with energy and charging cost derived from config |
| 14 | Charging | Vehicle pulls into a bay, cable connects, energy particles flow, x-ray battery fills, station screen counts up |
| 15 | Customize | Drag to rotate, zoom, 6 paints (changes the real 3D material), headlights, front/side/rear/interior views, exploded view, auto-rotate, reset |
| 16 | Performance | Radial gauges, counters, technical bars, front and side dimension diagrams, brochure download |
| 17 | **Calculators** | Three tabs: **Passenger fare** (new; pickup/destination labels, distance, journeys, days, base/per-km/included-km/minimum fare for both autos, regional presets, currency) — its distance slider drives a 3D route demo where both autos drive and their fares count up; **Vehicle running cost** (existing); **Driver earnings** (new; rides, average fare, distance, days, CNG/petrol price and mileage, electricity, maintenance, insurance, EMI, other — independent fare and ride count per vehicle) |
| 18 | **Smart city** | Street level → aerial: a wider district grid (residential, offices, shopping, metro/rail, campus, market), a fleet of instanced autos doing stop-and-go pickups, animated glowing route lines, pulsing pins, charging hubs and district labels |
| 19 | Sustainability | Smoggy city turns green (sky, fog, trees, solar panels, wind turbines); annual CO₂ estimate that separates tailpipe from grid emissions |
| 20 | Finale | Vehicle rolls into the showroom, spotlight, camera orbit, logo animation and the calls to action |

After the cinematic section: comparison table, gallery, test-drive form, dealer form, FAQ, contact form and footer.

Navigation: Home · Technology · Passenger Experience · Affordable Rides · Driver Benefits · Customize · Savings · Dealers · Book Now. Calls to action: Explore Passenger Experience, Calculate Your Savings, Explore Driver Benefits, Book a Test Drive, Become an Auto Owner, Become a Dealer, Download Brochure.

Global features: sticky glass navigation, full-screen mobile menu, scroll progress bar, scene navigation dots (20), custom cursor, sound toggle (synthesised motor hum, off by default), reduced-motion mode (also follows the OS setting; disables depth of field, speed streaks and wheel dust), "Skip cinematic" button, WhatsApp button, sticky mobile booking bar, booking/reservation/dealer/contact modals with focus trapping.

## Architecture

```
src/
  animations/        master scroll timeline + one builder per scene
    animState.ts       the shared mutable state that GSAP writes and the render loop reads
    masterTimeline.ts  measures DOM sections → builds one timeline → ScrollTrigger scrub
    storyAnimation.ts  phase 2 scenes: pickup, journey, fare, drop-off, use cases, earnings, day, network
    passengerAnimation.ts  keyframed boarding / exit paths (vehicle frame), seat layout, clearance notes
    assemblyAnimation.ts, cameraAnimation.ts, driverAnimation.ts,
    drivingAnimation.ts, chargingAnimation.ts, sceneAnimations.ts
  components/three/  persistent canvas: SceneManager, ElectricAuto, AutoComponents (procedural model),
                     characters/ (shared bone rig, clips, Character component), Driver, Passengers,
                     ConventionalAuto, CityEnvironment + CityDetails (signals, shelters, shops, pedestrians,
                     landmarks), SmartCityNetwork, BusinessViz (fare route demo, earnings bars), MotionFX,
                     Studio, ChargingStation, BatterySystem, Particles, Lighting, CameraController, Effects, Hotspots
  components/scenes/ DOM overlay for each of the 12 scenes (sticky sections)
  components/ui/     nav, loader, forms, customizer, calculator, footer and the other UI pieces
  config/            brandConfig, vehicleConfig (specs, parts, hotspots incl. comfort, model URLs), sceneConfig,
                     calculatorConfig, fareConfig, earningsConfig, scenarioConfig, characterConfig, routeConfig
  services/api.ts    form submission layer (Laravel-friendly)
  store/             zustand: app/UI state, running-cost, fare and earnings calculator state
```

**How scrolling drives the scene:** each scene is a DOM section with a scroll length set in `sceneConfig.ts`. `masterTimeline.ts` measures the sections and places each scene's GSAP tweens on one paused timeline, where 1 time unit equals 1 viewport height of scroll. ScrollTrigger then scrubs that timeline. All tweens act on the plain `anim` object, which `useFrame` hooks read every frame, so scrolling up reverses everything exactly and React never re-renders during scroll. The timeline is rebuilt automatically when the viewport width or content height changes.

**Timing:** change scene lengths in `src/config/sceneConfig.ts`. Change in-scene timing in the matching file under `src/animations/` (positions are fractions 0–1 of the scene). For the phase 2 scenes the fractions span only the pinned part of the section (height − 1 viewport), so every beat happens while its text is on screen; the final viewport holds the end state. Scene windows are clamped to the scrollable range so the master timeline is never time-scaled.

**Passengers & characters:** every character (driver, passengers, conventional-auto driver) uses one procedural bone rig with Mixamo-style names and the clips Walk, SitDown, GripHandles, Stand plus additive Duck, Hail, LookLeft, Sway and Phone. Boarding and exit are keyframed paths in the vehicle frame (`passengerAnimation.ts`); walking is driven by distance travelled so feet do not slide. Passengers step from the kerb onto the floor through the left opening, crouch under the canopy, slide across, turn and sit; seat positions keep heads below the canopy and shoulders inside the body. While waiting or leaving they are posed in the stop's frame; once seated they follow the live vehicle, so they stay in sync during driving, braking and turns. Accessories swap between standing and seated variants (for example shopping bags move to the lap and a cane rests against the knee).

**Lazy creation and disposal:** the conventional auto, fare route demo, earnings bars and smart-city network are only created the first time their scene is reached. Every component disposes the geometries, materials and textures it creates; character geometries are shared and cached.

## Editing content

- **Passenger fares (illustrative), currencies, regional presets:** `src/config/fareConfig.ts`
- **Driver earnings example, earnings calculator defaults, day-in-the-life figures:** `src/config/earningsConfig.ts`
- **Use-case scenarios (passengers, landmarks, distance, benefits):** `src/config/scenarioConfig.ts`
- **Passenger characters (looks, heights, accessories):** `src/config/characterConfig.ts`
- **City layout, story stops, network districts, charging hubs:** `src/config/routeConfig.ts`
- **Comfort hotspots:** `comfortHotspots` in `src/config/vehicleConfig.ts`

- **Brand, contact, navigation:** `src/config/brandConfig.ts`
- **Specifications, dimensions, warranty, charging info, paints, hotspots:** `src/config/vehicleConfig.ts`. Set `specsVerified = true` once real data is in; this removes the "placeholder" labels.
- **Calculator defaults and emission factors:** `src/config/calculatorConfig.ts`
- **Structured data / SEO:** `index.html` (JSON-LD deliberately contains no specifications until they are verified), `public/sitemap.xml`, `public/robots.txt`. Replace `https://www.example.com` with your domain.
- **Brochure:** replace `public/brochures/nova-e3-brochure-placeholder.pdf` (generated by `node scripts/make-brochure.mjs`) and update `brochureUrl`.

## Replacing the procedural model with a production GLB

1. In Blender, model the vehicle with **+Y up and +Z forward** (the glTF exporter converts Blender's Z-up), in metres, with the origin on the ground under the vehicle's centre.
2. Name the top-level objects exactly as follows (each one moves independently in the exploded view):
   `chassis, body_front, body_left, body_right, body_rear, roof, windshield, wheel_front, wheel_rear_left, wheel_rear_right, motor, battery_pack, suspension_front, suspension_rear, driver_seat, passenger_seat, dashboard, steering_handle, headlight_left, headlight_right, taillights, mirror_left, mirror_right, charging_port`
   Optional: `motor_rotor` (spins), `dash_screen` (a plane that receives the live dashboard texture).
3. **Wheel pivots:** the origin of each `wheel_*` object must sit on the axle centre, with the axle along local X.
4. Name the paint material with a name containing `paint` and the glass material with a name containing `glass`. The customizer will then recolour the paint in real time.
5. Export a GLB with Draco or Meshopt compression and KTX2 textures (for example `gltf-transform optimize in.glb out.glb --compress draco --texture-compress ktx2`), and place it in `public/models/`.
6. Set `modelConfig.glbUrl = '/models/nova-e3.glb'` in `vehicleConfig.ts`. To host the Draco decoder yourself, also change `dracoDecoderPath`.
7. Adjust each part's `explode` offset in `vehicleConfig.parts` to suit the real geometry. The `HUBS` and anchor positions in `AutoComponents.ts` / `ElectricAuto.tsx` drive the energy-flow paths and the charging port.

**Characters:** the driver and passengers share the rig in `components/three/characters/rig.ts`. To use production characters, export rigged GLBs with the same bone names and clip names and feed their scene and animations into `useCharacter` (`characters/Character.tsx`); the pose functions stay the same.

**Driver:** export a rigged character with Mixamo-style bone names (`Hips, Spine, Chest, Neck, Head, LeftArm, LeftForeArm, LeftHand, LeftUpLeg, LeftLeg, LeftFoot`, plus the `Right*` equivalents) and clips named `Walk`, `SitDown` and `GripHandles`. Then set `modelConfig.driverGlbUrl`. `driverAnimation.ts` already maps scroll to root motion, clip times and blend weights. Note: GLB loading for the driver is **not yet wired up**. `Driver.tsx` currently always builds the procedural rig, so load the GLB with `useGLTF` and feed its scene and animations into the same mixer logic.

## Backend / forms

The forms validate on the client and call `src/services/api.ts`:

| Form | Endpoint (POST, JSON) |
|------|-----------------------|
| Test drive | `/api/test-drive-bookings` |
| Reservation | `/api/vehicle-reservations` |
| Dealer | `/api/dealer-enquiries` |
| Contact | `/api/enquiries` |

Set `VITE_API_BASE_URL` (for example `https://api.example.com`). Responses with status 422 and a Laravel-style `errors` object are shown next to the matching fields. A successful response can return `{ reference, message }`. **Without `VITE_API_BASE_URL`, the site shows a "Demo only. Nothing was submitted." message and never reports a successful booking.** Configure CORS on the API for your site's domain.

## Performance

- One persistent `<Canvas>` that is never remounted. Rendering stops (`frameloop="never"`) once the user scrolls past the cinematic section or the tab is hidden.
- Device tiers (`high` / `medium` / `low`) based on cores, memory, screen size and touch support, then refined at runtime by drei's `PerformanceMonitor`. Lower tiers drop the reflective floor, shadows, post-processing and headlight spotlights, and use fewer particles and buildings. The pixel ratio adapts.
- Buildings are merged into one draw call. Streetlights, trees, light pools, solar panels and battery cells are instanced.
- three.js and R3F are code-split. The DOM site loads first.
- If WebGL is unavailable, or the canvas fails, the site switches to a static SVG backdrop. All content, the customizer (colour preview), the calculator and the forms keep working.

## Deployment

`npm run build` outputs a static site in `dist/`. Deploy it to any static host (Vercel, Netlify, Cloudflare Pages, S3 + CloudFront, Nginx). Set the `VITE_*` variables at build time. This is a single-page site, so no rewrite rules are needed.

## Testing (phase 2)

Done, on this Mac (Chrome headless with GPU, 1440×900 and 390×844; Firefox headless 1280×800):

- `npm run typecheck` and `npm run build` pass with no errors.
- Every scene screenshotted forward; reverse scrolling checked (e.g. from drop-off back into pickup restores the boarding state).
- Passenger entry/exit, driver positioning and camera paths reviewed frame by frame; cameras that clipped through vehicles or people were re-routed.
- Fare calculator checked by hand (10 km: ₹170 vs ₹115, ₹55 per journey, 32%); earnings calculator checked by hand (daily net ₹748 vs ₹1,023).
- Use-case switching, calculator tabs, payment method selection, reduced-motion and sound toggles tested.
- No console errors or warnings in Chrome or Firefox.
- Performance (headless Chrome, M-series Mac): ~61 fps in every new scene after warm-up; JS heap ~110–135 MB and stable across a full pass and back.

Not done:

- Safari (needs "Allow Remote Automation" enabled), real phones, low-end Android devices and touch-scroll feel.
- GPU memory profiling on low-end hardware.
- Screen-reader walkthrough of the new sections.
- Playback with production GLB vehicle/characters (loading for character GLBs is not wired up yet).

## Outstanding dependencies (to be supplied)

- Production vehicle GLB and rigged driver + passenger GLBs (plus wiring up character GLB loading, see above)
- Verified fares/tariffs and a real fare policy if fares are shown publicly (`fareConfig.ts`); verified earnings assumptions (`earningsConfig.ts`)
- Verified comfort features and dimensions (seating capacity, legroom, step height) before using them as claims
- A real payment integration if one is ever wanted (the drop-off phone is a visual demo and never processes payments)
- Verified specifications, warranty and charging data (`vehicleConfig.ts`), then `specsVerified = true`
- Real brand name, logo, contact details, social links and domain
- Product photography for the gallery (it currently shows illustrations)
- Final brochure PDF
- Backend API for the forms (`VITE_API_BASE_URL`)
- Region-specific emission factors (`calculatorConfig.ts`)
