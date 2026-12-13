import * as T from 'three/webgpu'
import {
  Fn,
  uniform,
  texture,
  instancedBufferAttribute,
  uv,
  positionLocal,
  vec2,
  vec3,
  vec4,
  float,
  abs,
  atan,
  asin,
  sin,
  cos,
  exp,
  pow,
  dot,
  fract,
  floor,
  length,
  max,
  min,
  mix,
  clamp,
  smoothstep,
  step,
  normalize,
  cameraPosition,
  screenCoordinate,
} from 'three/tsl'
import { Engine, RenderPipeline, triangularDither } from 'web-fps-engine'
import { maps, V, seed, clamp as clampNum, damp, TAU } from './assets.js'

const hash2 = Fn(([p]) => fract(fract(dot(p, vec2(0.06711056, 0.00583715))).mul(52.982)))
const lum3 = Fn(([c]) => dot(c, vec3(0.243, 0.683, 0.074)))
const filmCurve = Fn(([x]) => {
  const c = max(x, vec3(0.0))
  const num = c.mul(c.mul(2.27).add(0.148))
  const den = c.mul(c.mul(2.11).add(0.83)).add(0.175)
  return clamp(num.div(den), 0.0, 1.0)
})

// Quality presets (settings 0/1/2).
export const TIERS = {
  low: { name: 'low', dpr: 1, maxPixels: 950000, msaa: 0, aa: 'none', bloomLevels: 1, ao: 'off', shadowSize: 1536, halo: 0 },
  standard: { name: 'standard', dpr: 1.25, maxPixels: 1940000, msaa: 0, aa: 'fxaa', bloomLevels: 1, ao: 'half', shadowSize: 2048, halo: 0.042 },
  high: { name: 'high', dpr: 1.65, maxPixels: 3200000, msaa: 4, aa: 'none', bloomLevels: 2, ao: 'half', shadowSize: 4096, halo: 0.034 },
}
const TIER_NAMES = ['low', 'standard', 'high']
export const FOLIAGE_LAYER = 4

export async function makeView(canvas, settings) {
  const engine = await Engine.create({
    canvas,
    tiers: TIERS,
    tier: TIER_NAMES[settings.quality],
    pauseOnHidden: false,
    powerPreference: 'high-performance',
  })
  engine.pause('banquet')
  const gpu = engine.renderer
  gpu.outputColorSpace = T.SRGBColorSpace
  gpu.shadowMap.enabled = true
  gpu.shadowMap.type = T.PCFShadowMap
  gpu.shadowMap.autoUpdate = false
  gpu.shadowMap.needsUpdate = true

  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(65, 1, 0.042, 105)
  camera.rotation.order = 'YXZ'

  const u = {
    time: uniform(0),
    inside: uniform(0),
    dusk: uniform(0),
    exposure: uniform(1),
    distress: uniform(0),
    uHalo: uniform(engine.tier.halo),
  }

  // Banquet's signature filmic grade ported to native WebGPU/TSL.
  const gradeNode = (ctx) =>
    Fn(() => {
      const uv0 = ctx.uv
      const delta = uv0.sub(0.5)
      const vig = dot(delta, delta)
      const s = u.distress.mul(step(0.917, hash2(vec2(floor(uv0.y.mul(90.0)), floor(ctx.time.mul(18.0))))))
      const uvT = vec2(clamp(uv0.x.add(s.mul(0.003).mul(sin(ctx.time.mul(158.0).add(uv0.y)))), 0.0, 1.0), uv0.y)

      let c = ctx.color.sample(uvT).rgb
      const z = ctx.viewDistance
      const aoMask = step(z, 38.0)
      c = c.mul(mix(float(1.0), ctx.ao, ctx.aoStrength.mul(aoMask)))
      c = c.add(min(ctx.bloom.rgb.mul(u.uHalo), vec3(0.085)))

      const haze = float(1.0).sub(exp(max(float(0.0), z.sub(2.4)).mul(-0.00218).mul(float(1.0).sub(u.inside.mul(0.91)))))
      const hazeCol = mix(vec3(1.02, 0.86, 0.66), vec3(0.59, 0.187, 0.112), u.dusk)
      c = mix(c, hazeCol, haze.mul(0.69).mul(step(z, 90.0)))

      c = c.mul(u.exposure).mul(vec3(1.026, 1.005, 0.947))
      c = filmCurve(c)
      c = mix(vec3(lum3(c)), c, float(1.061).sub(u.inside.mul(0.071)).sub(u.dusk.mul(0.078)))
      c = mix(c, c.mul(vec3(1.23, 0.69, 0.56)), u.distress)
      c = pow(max(vec3(0.0), c), vec3(0.467))
      c = c.mul(vec3(0.99, 0.989, 0.954)).add(vec3(0.012, 0.018, 0.016).mul(vec3(1.0).sub(c)))
      const vigMul = max(float(0.38), float(1.0).sub(vig.mul(float(0.33).add(u.inside.mul(0.17)).add(u.distress.mul(0.55)))).sub(vig.mul(vig).mul(0.83)))
      c = c.mul(vigMul)

      const grain = hash2(screenCoordinate.xy.add(vec2(fract(ctx.time.mul(12.0)), floor(ctx.time.mul(21.0)).mul(13.0)))).sub(0.5)
      c = clamp(c.add(grain.mul(float(0.024).add(u.distress.mul(0.042)))).add(triangularDither(uv0, ctx.time)), 0.0, 1.0)
      return vec4(c, float(1.0))
    })()

  const pipe = new RenderPipeline(engine, {
    scene,
    camera,
    gradeNode,
    bloom: { strength: 1.0, radius: 0.45, threshold: 0.68, smoothWidth: 0.08 },
    ao: { radius: 0.22, scale: 1.0, samples: 8, resolutionScale: 0.5 },
    dynamicResolution: { targetMs: 20, steps: [0.5, 0.625, 0.75, 0.875, 1], window: 120, hysteresisSec: 1.75 },
  })
  engine.add(pipe)

  const sun = new T.DirectionalLight(0xffe5be, 3.4)
  sun.position.set(-15, 24, -12)
  sun.castShadow = true
  sun.shadow.autoUpdate = false
  sun.shadow.needsUpdate = true
  sun.shadow.mapSize.set(3072, 3072)
  Object.assign(sun.shadow.camera, { top: 20, bottom: -20, left: -20, right: 20, near: 1, far: 68 })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.normalBias = 0.018
  sun.shadow.bias = -0.00016
  sun.shadow.radius = 2.25
  sun.shadow.intensity = 0.95
  const hemi = new T.HemisphereLight(0xe8f1ff, 0xb6a085, 1.32)
  scene.add(sun, sun.target, hemi)

  // Karst mountain sky dome (pure TSL MeshBasicNodeMaterial)
  const uSunDir = uniform(sun.position.clone().normalize())
  const skyMat = new T.MeshBasicNodeMaterial({
    side: T.BackSide,
    depthWrite: false,
    depthTest: true,
    fog: false,
  })
  skyMat.colorNode = Fn(() => {
    const dir = normalize(positionLocal)
    const a = atan(dir.x, dir.z.negate()).div(6.283185)
    const b = asin(clamp(dir.y, -1.0, 1.0))
    const uCoord = abs(fract(a.mul(1.5).add(0.354)).mul(2.0).sub(1.0))
    const vCoord = b.div(1.076).add(0.033)
    let col = texture(maps.karst, vec2(uCoord, clamp(vCoord, 0.005, 0.99))).rgb
    col = mix(col, vec3(0.26, 0.418, 0.55), smoothstep(0.83, 1.12, vCoord))
    col = col.mul(vec3(1.55, 1.41, 1.26))
    const s = max(float(0.0), dot(dir, uSunDir))
    let sunset = col
      .mul(vec3(1.01, 0.44, 0.29))
      .add(vec3(0.405, 0.084, 0.016).mul(pow(max(float(0.0), float(1.0).sub(abs(vCoord.sub(0.49)))), float(4.0))))
    sunset = mix(sunset, vec3(0.044, 0.06, 0.12), smoothstep(0.42, 1.3, vCoord).mul(0.88))
    col = mix(col, sunset, u.dusk)
    col = col.add(
      vec3(1.0, 0.8, 0.51).mul(
        pow(s, float(14.0))
          .mul(0.22)
          .add(pow(s, float(196.0)).mul(0.58))
          .add(pow(s, float(2400.0)).mul(2.0))
          .add(smoothstep(0.99982, 0.99995, s).mul(12.0)),
      ),
    )
    return vec4(col, float(1.0))
  })()
  const sky = new T.Mesh(new T.SphereGeometry(79, 48, 24), skyMat)
  sky.renderOrder = -1
  sky.frustumCulled = false
  scene.add(sky)

  const daySun = new T.Color(0xffe4bb)
  const duskSun = new T.Color(0xff7843)
  const dayHemi = new T.Color(0xe3eeff)
  const duskHemi = new T.Color(0xafa9c5)

  // Floating valley dust motes (WebGPU-native billboarded InstancedMesh)
  const motePositions = []
  const r = seed(137)
  for (let i = 0; i < 1150; i++) motePositions.push(r(-15, 15), r(0, 5.6), r(-9, 16))
  for (let i = 0; i < 900; i++) motePositions.push(r(-7, 7), r(0, 5.2), r(-35, -7.5))
  const moteCount = motePositions.length / 3
  const moteBaseAttr = new T.InstancedBufferAttribute(new Float32Array(motePositions), 3)
  const moteBase = instancedBufferAttribute(moteBaseAttr)

  const moteWorldPos = Fn(() => {
    const v = moteBase
    const dy = sin(v.z.mul(18.0).add(u.time.mul(0.45))).mul(0.23)
    const dx = cos(v.x.mul(7.0).add(u.time.mul(0.36))).mul(0.52)
    return vec3(v.x.add(dx), v.y.add(dy), v.z)
  })
  const moteMat = new T.SpriteNodeMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  })
  moteMat.positionNode = moteWorldPos()
  moteMat.scaleNode = float(0.022)
  moteMat.colorNode = Fn(() => {
    const p = moteWorldPos()
    const dist = length(p.sub(cameraPosition))
    const k = float(0.28)
      .mul(smoothstep(0.0, 1.0, dist))
      .mul(float(1.0).sub(smoothstep(3.0, 10.0, dist)))
      .mul(cos(u.time.mul(1.1).add(p.z.mul(20.0))).mul(0.44).add(0.55))
    const disc = float(1.0).sub(smoothstep(0.06, 0.5, length(uv().sub(0.5))))
    return vec4(1.0, 0.84, 0.51, k.mul(disc))
  })()
  const motes = new T.InstancedMesh(new T.PlaneGeometry(1, 1), moteMat, moteCount)
  motes.count = moteCount
  motes.frustumCulled = false
  const idM = new T.Matrix4()
  for (let i = 0; i < moteCount; i++) motes.setMatrixAt(i, idM)
  motes.instanceMatrix.needsUpdate = true
  scene.add(motes)

  let quality = -1
  let stage = 0
  let exposure = 1
  let time = 0
  let focusZ = 0
  let lastStep = 0
  let foliage = []

  function pace(dt) {
    lastStep = dt
  }

  function size(settings) {
    if (quality !== settings.quality) {
      quality = settings.quality
      engine.setTier(TIER_NAMES[quality])
      u.uHalo.value = engine.tier.halo
      if (pipe.dynRes) pipe.dynRes.enabled = quality < 2
      setFoliageAA()
    }
    pipe.resize(innerWidth, innerHeight)
    const map = Math.min(engine.caps.maxTexture, engine.tier.shadowSize)
    if (sun.shadow.mapSize.x !== map) {
      sun.shadow.mapSize.set(map, map)
      if (sun.shadow.map) {
        sun.shadow.map.dispose()
        sun.shadow.map = null
      }
      sun.shadow.needsUpdate = true
    }
  }

  function setFoliageAA() {
    const a2c = engine.tier.msaa > 0 && !engine.caps.software
    for (const mat of foliage) {
      if (mat.alphaToCoverage !== a2c) {
        mat.alphaToCoverage = a2c
        mat.needsUpdate = true
      }
    }
  }

  function foliageLayer(materials) {
    foliage = [...materials]
    setFoliageAA()
  }

  function placeSun() {
    const n = stage
    const o = V(14.7, 24 - 4.8 * n, 13.2 - 2 * n)
    sun.position.copy(o)
    sun.position.z += focusZ
    sun.target.position.set(0, 0, focusZ)
    sun.target.updateMatrixWorld()
    const half = focusZ ? 24.5 : 20
    Object.assign(sun.shadow.camera, { top: half, bottom: -half, left: -half, right: half })
    sun.shadow.camera.updateProjectionMatrix()
    uSunDir.value.copy(o).normalize()
    sun.shadow.needsUpdate = true
  }

  function lightPhase(n) {
    stage = n
    placeSun()
  }

  function follow(z) {
    const f = z < -7.7 ? -13.5 : z > -6.3 ? 0 : focusZ
    if (f !== focusZ) {
      focusZ = f
      placeSun()
    }
  }

  function draw(dt, indoor, flash, settings, exact = false) {
    time += dt
    u.time.value = time
    const f = exact ? 1 : 1 - Math.exp(-dt * 2.8)
    u.inside.value += (indoor - u.inside.value) * f
    const k = Math.min(2.999, stage)
    const i = Math.floor(k)
    const goal = [0, 0.19, 0.54, 1][i] + ([0, 0.19, 0.54, 1][i + 1] - [0, 0.19, 0.54, 1][i]) * (stage - i)
    const dusk = (u.dusk.value += ((stage >= 3 ? 1 : goal) - u.dusk.value) * (exact ? 1 : 1 - Math.exp(-dt * 1.36)))
    sun.color.copy(daySun).lerp(duskSun, dusk)
    sun.intensity = 4.32 - 1.85 * dusk
    hemi.color.copy(dayHemi).lerp(duskHemi, dusk)
    hemi.intensity = 1.76 - 0.84 * dusk
    exposure = 1.035 + 0.39 * u.inside.value + 0.095 * dusk
    u.exposure.value = exposure * settings.brightness
    u.distress.value = settings.motion ? flash : 0
    sky.position.copy(camera.position)
    camera.updateMatrixWorld()
    view.cullProps?.(camera, sun.shadow.needsUpdate)
    const t0 = performance.now()
    gpu.info.reset()
    pipe.render(exact ? 0 : dt, time)
    if (!exact && lastStep > 0) {
      const ri = gpu.info.render
      engine.stats.record(lastStep * 1000, performance.now() - t0, ri.drawCalls ?? ri.calls ?? 0, ri.triangles ?? 0)
      lastStep = 0
    }
  }

  function restore() {
    scene.traverse((o) => {
      const mats = Array.isArray(o.material) ? o.material : o.material ? [o.material] : []
      for (const mat of mats) {
        for (const k in mat) {
          const t = mat[k]
          if (t && t.isTexture && (t.isCanvasTexture || t.isDataTexture)) t.needsUpdate = true
        }
      }
    })
    if (view.noise) view.noise.needsUpdate = true
    sun.shadow.needsUpdate = true
  }

  const view = {
    scene,
    camera,
    gpu,
    engine,
    backend: engine.backend,
    pipe,
    draw,
    size,
    pace,
    lightPhase,
    follow,
    u,
    sun,
    sky,
    foliageLayer,
    restore,
    updateShadow: () => (sun.shadow.needsUpdate = true),
    scale(s, settings) {
      pipe.setUserScale(s)
      size(settings)
    },
  }
  size(settings)
  return view
}
