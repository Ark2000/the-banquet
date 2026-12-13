import {
  Fn,
  Loop,
  If,
  Discard,
  uniformArray,
  texture,
  uv,
  positionLocal,
  positionWorld,
  materialColor,
  materialOpacity,
  frontFacing,
  vec2,
  vec3,
  vec4,
  float,
  abs,
  max,
  min,
  mix,
  clamp,
  smoothstep,
  sin,
  exp,
  pow,
  dot,
} from 'three/tsl'
import { T, m, maps } from './craft.js'
import { store } from './assets.js'

const sdR = Fn(([pt, b]) => {
  const r = abs(pt).sub(b)
  return max(r.x, r.y)
})

const floorPlan = Fn(([p]) => {
  const a = sdR(p.sub(vec2(-10.75, 1.0)), vec2(3.6, 5.2))
  const b = sdR(p.sub(vec2(10.75, -0.7)), vec2(3.6, 5.4))
  const c = sdR(p.sub(vec2(-10.75, -15.6)), vec2(3.6, 5.2))
  const d = sdR(p.sub(vec2(10.75, -15.6)), vec2(3.6, 5.4))
  return min(min(a, b), min(c, d))
})

const hallPlan = Fn(([p]) => sdR(p.sub(vec2(0.0, -30.6)), vec2(6.4, 4.7)))

function upgradeToNodeMaterial(mat) {
  if (mat.isNodeMaterial) return mat
  const nm = new T.MeshStandardNodeMaterial({
    color: mat.color ? mat.color.clone() : 0xffffff,
    map: mat.map ?? null,
    normalMap: mat.normalMap ?? null,
    roughness: mat.roughness ?? 0.85,
    roughnessMap: mat.roughnessMap ?? null,
    metalness: mat.metalness ?? 0,
    metalnessMap: mat.metalnessMap ?? null,
    emissive: mat.emissive ? mat.emissive.clone() : 0x000000,
    emissiveMap: mat.emissiveMap ?? null,
    emissiveIntensity: mat.emissiveIntensity ?? 1,
    alphaTest: mat.alphaTest ?? 0,
    transparent: mat.transparent ?? false,
    opacity: mat.opacity ?? 1,
    side: mat.side ?? T.FrontSide,
    depthWrite: mat.depthWrite ?? true,
    vertexColors: mat.vertexColors ?? false,
  })
  if (mat.normalScale && nm.normalScale) nm.normalScale.copy(mat.normalScale)
  nm.userData = { ...mat.userData }
  nm.name = mat.name
  return nm
}

export function wireLight(view, space, spots = []) {
  const ao = space.occlusion
  const lamps = Array.from({ length: 12 }, (_, i) => (spots[i] ? new T.Vector4(...spots[i]) : new T.Vector4(0, -200, 0, 0)))
  ao.needsUpdate = true

  const noise = new T.DataTexture(new Uint8Array(512 * 512 * 4), 512, 512)
  noise.wrapS = noise.wrapT = T.RepeatWrapping
  noise.anisotropy = 4
  noise.magFilter = T.LinearFilter
  noise.minFilter = T.LinearMipmapLinearFilter
  noise.generateMipmaps = true
  noise.colorSpace = T.NoColorSpace
  view.noise = noise
  view.baking = store.bake('fbm512', 'fbm', { w: 512, h: 512, seed: 1693 }).then((r) => {
    noise.image = { data: new Uint8Array(r.data.buffer, r.data.byteOffset, r.data.byteLength), width: r.w, height: r.h }
    noise.needsUpdate = true
  })

  const uTime = view.u.time
  const uDusk = view.u.dusk
  const uLamps = uniformArray(lamps, 'vec4')

  const plasterSet = new Set([m.chalk, m.white, m.adobe, m.grey, m.grey2, m.plinth])
  const already = new Set()
  const upgraded = new WeakMap()

  function wire(rawMat) {
    if (!rawMat || (!rawMat.isMeshStandardMaterial && !rawMat.isMeshStandardNodeMaterial)) return rawMat
    if (already.has(rawMat)) return upgraded.get(rawMat) ?? rawMat

    const mat = upgradeToNodeMaterial(rawMat)
    already.add(rawMat)
    already.add(mat)
    upgraded.set(rawMat, mat)

    const terrain = rawMat === m.ground
    const wind = !!mat.userData.wind
    const plaster = plasterSet.has(rawMat)
    const fabric = !!mat.userData.fabric
    const plant = wind && !fabric

    // 1. Vertex wind sway (banners & foliage)
    if (wind) {
      mat.positionNode = Fn(() => {
        const wPos = positionWorld
        const waveA = sin(wPos.x.mul(1.73).add(uTime.mul(1.22)).add(wPos.z.mul(0.43))).add(
          sin(wPos.x.mul(4.09).add(uTime.mul(2.55)).add(wPos.y.mul(1.48))).mul(0.37),
        )
        const uvy = uv().y
        const dz = waveA.mul(fabric ? float(1.0).sub(uvy).mul(0.083) : uvy.mul(0.052))
        const dx = waveA.mul(uvy).mul(fabric ? 0.019 : 0.027)
        return positionLocal.add(vec3(dx, float(0.0), dz))
      })()
    }

    // 2. Surface color & roughness (terrain stone/moss/wetness, plaster damp, fabric back-face, plant indoor cutout)
    const baseSample = Fn(() => {
      const wPos = positionWorld
      const pos2 = wPos.xz
      const nv = texture(noise, pos2.add(vec2(0.36, 0.55).mul(wPos.y)).mul(0.129)).r
      let col = materialColor.rgb.toVar()
      let alpha = materialOpacity.toVar()
      if (mat.map) {
        const texUv = fabric ? mix(vec2(float(1.0).sub(uv().x), uv().y), uv(), frontFacing) : uv()
        const s = texture(mat.map, texUv)
        col.mulAssign(s.rgb)
        alpha.mulAssign(s.a)
      }

      if (terrain) {
        const uvp = vec2(pos2.x, pos2.y.negate())
        const small = texture(noise, uvp.mul(0.65)).r
        const wear = nv.mul(1.6).add(small.mul(0.38)).sub(0.94)
        const square = sdR(pos2.sub(vec2(0.0, 0.2)), vec2(6.27, 6.23))
        const lane = abs(pos2.x.add(sin(pos2.y.mul(0.7)).mul(0.48))).sub(sin(pos2.y.mul(0.85)).mul(0.36).add(1.5))
        const yard = sdR(pos2.sub(vec2(0.0, -16.5)), vec2(6.25, 8.85))
        const gap = sdR(pos2.sub(vec2(6.07, -7.1)), vec2(0.8, 1.1))
        const doors = max(abs(pos2.y.add(15.6)).sub(1.3), abs(pos2.x).sub(8.0))
        const walk = min(min(square, min(lane, abs(pos2.y).sub(1.5))), min(min(yard, gap), doors))
        const stoneAmount = float(1.0)
          .sub(smoothstep(-0.27, 0.46, walk.add(wear.mul(4.6))))
          .mul(smoothstep(-0.36, -0.07, wear).mul(0.63).add(0.37))
        const rock = texture(maps.stone, uvp.mul(0.326)).rgb
        const shade = clamp(wear.mul(0.65).add(small.mul(0.39)).add(0.72), 0.46, 1.21)
        const earth = mix(col.mul(1.08), texture(maps.moss, uvp.mul(0.23)).rgb, smoothstep(0.16, 1.4, walk.sub(wear.mul(2.4))))
        const wet = smoothstep(0.685, 0.739, nv.add(small.mul(0.28)).sub(0.07)).mul(stoneAmount)
        col.assign(mix(earth, rock.mul(vec3(1.24, 1.18, 1.08)), stoneAmount).mul(shade).mul(float(1.0).sub(wet.mul(0.42))))
      }

      if (plaster) {
        const chip = texture(noise, vec2(wPos.x.add(wPos.z).mul(0.38), wPos.y.mul(0.32))).r
        const damp = float(1.0).sub(smoothstep(0.12, 0.92, wPos.y.add(chip.mul(1.57)).sub(0.69)))
        col.mulAssign(mix(vec3(1.0), vec3(0.47, 0.44, 0.34), damp).mul(nv.mul(0.61).add(0.65)))
        col.mulAssign(float(1.0).sub(smoothstep(2.12, 3.29, wPos.y).mul(0.28)))
      }

      if (plant) {
        const inHouse = floorPlan(pos2).lessThan(0.18).and(wPos.y.lessThan(3.71))
        const inHall = hallPlan(pos2).lessThan(0.25).and(wPos.y.lessThan(6.2))
        const inGate = abs(wPos.x).lessThan(5.4).and(wPos.z.lessThan(-5.42)).and(wPos.z.greaterThan(-7.75)).and(wPos.y.lessThan(2.536))
        If(inHouse.or(inHall).or(inGate), () => {
          Discard()
        })
        col.mulAssign(nv.mul(0.61).add(0.62).mul(uv().y.mul(0.44).add(0.7)))
      }

      return vec4(col, alpha)
    })

    // Only replace colorNode when needed (saves node overhead while keeping mat.map untouched on unmodified materials)
    if (terrain || plaster || plant || fabric) {
      mat.colorNode = baseSample()
      mat.map = null
    }

    if (terrain) {
      mat.roughnessNode = Fn(() => {
        const wPos = positionWorld
        const pos2 = wPos.xz
        const nv = texture(noise, pos2.add(vec2(0.36, 0.55).mul(wPos.y)).mul(0.129)).r
        const uvp = vec2(pos2.x, pos2.y.negate())
        const small = texture(noise, uvp.mul(0.65)).r
        const wear = nv.mul(1.6).add(small.mul(0.38)).sub(0.94)
        const square = sdR(pos2.sub(vec2(0.0, 0.2)), vec2(6.27, 6.23))
        const lane = abs(pos2.x.add(sin(pos2.y.mul(0.7)).mul(0.48))).sub(sin(pos2.y.mul(0.85)).mul(0.36).add(1.5))
        const yard = sdR(pos2.sub(vec2(0.0, -16.5)), vec2(6.25, 8.85))
        const gap = sdR(pos2.sub(vec2(6.07, -7.1)), vec2(0.8, 1.1))
        const doors = max(abs(pos2.y.add(15.6)).sub(1.3), abs(pos2.x).sub(8.0))
        const walk = min(min(square, min(lane, abs(pos2.y).sub(1.5))), min(min(yard, gap), doors))
        const stoneAmount = float(1.0)
          .sub(smoothstep(-0.27, 0.46, walk.add(wear.mul(4.6))))
          .mul(smoothstep(-0.36, -0.07, wear).mul(0.63).add(0.37))
        const wet = smoothstep(0.685, 0.739, nv.add(small.mul(0.28)).sub(0.07)).mul(stoneAmount)
        return mix(float(0.82), float(0.16), wet)
      })()
    }

    // 3. Cavity contact AO + interior ceiling cover
    mat.aoNode = Fn(() => {
      const wPos = positionWorld
      const pos2 = wPos.xz
      const nv = texture(noise, pos2.add(vec2(0.36, 0.55).mul(wPos.y)).mul(0.129)).r
      const grd = texture(ao, vec2(pos2.x.add(24.0).div(48.0), float(24.0).sub(pos2.y).div(72.0))).r
      const inHome = max(
        float(1.0).sub(smoothstep(-1.3, 0.37, floorPlan(pos2))).mul(float(1.0).sub(smoothstep(2.94, 3.4, wPos.y))),
        float(1.0).sub(smoothstep(-1.6, 0.3, hallPlan(pos2))).mul(float(1.0).sub(smoothstep(4.2, 4.7, wPos.y))),
      )
      const contact = mix(grd, float(1.0), smoothstep(0.01, 0.83, wPos.y))
      const cover = mix(float(1.0), float(0.24), inHome).mul(contact.mul(0.39).add(0.61))
      return clamp(cover.mul(nv.mul(0.29).add(0.83)), 0.05, 1.0)
    })()

    // 4. Warm 12-lamp local bounce + sunlit interior window bounce (preserves existing emissive)
    const baseEmissive = mat.emissive ? mat.emissive.clone().multiplyScalar(mat.emissiveIntensity ?? 1) : new T.Color(0, 0, 0)
    mat.emissiveNode = Fn(() => {
      const wPos = positionWorld
      const pos2 = wPos.xz
      const tint = mat.color ? vec3(mat.color.r, mat.color.g, mat.color.b) : vec3(1.0)
      const out = vec3(baseEmissive.r, baseEmissive.g, baseEmissive.b).toVar()

      if (plant) {
        out.addAssign(tint.mul(vec3(0.14, 0.13, 0.08)).mul(float(1.0).sub(uDusk.mul(0.65))))
        return out
      }
      if (fabric) {
        out.addAssign(tint.mul(vec3(0.22, 0.11, 0.08)))
      }

      const d1 = wPos.sub(vec3(-13.28, 1.14, 2.89))
      const d2 = wPos.sub(vec3(12.72, 1.23, -2.83))
      const lamp = float(1.0).div(dot(d1, d1).mul(1.41).add(0.38)).add(float(1.0).div(dot(d2, d2).mul(1.34).add(0.32))).toVar()
      Loop(12, ({ i }) => {
        const lp = uLamps.element(i)
        const lw = lp.w
        If(lw.greaterThan(0.0), () => {
          const dv = wPos.sub(lp.xyz)
          lamp.addAssign(lw.div(dot(dv, dv).mul(1.38).add(0.36)))
        })
      })
      out.addAssign(tint.mul(vec3(1.0, 0.41, 0.092)).mul(lamp).mul(uDusk.mul(0.59).add(0.32)).mul(0.45))

      const inHome = max(
        float(1.0).sub(smoothstep(-1.3, 0.37, floorPlan(pos2))).mul(float(1.0).sub(smoothstep(2.94, 3.4, wPos.y))),
        float(1.0).sub(smoothstep(-1.6, 0.3, hallPlan(pos2))).mul(float(1.0).sub(smoothstep(4.2, 4.7, wPos.y))),
      )
      If(inHome.greaterThan(0.005), () => {
        const facade = abs(wPos.x)
        const northPane = mix(float(-16.62), float(-15.6), wPos.x.lessThan(0.0))
        const southPane = mix(float(-1.72), float(1.0), wPos.x.lessThan(0.0))
        const paneZ = mix(southPane, northPane, wPos.z.lessThan(-7.0))
        const dz0 = pos2.y.sub(paneZ)
        const dz1 = dz0.sub(3.11)
        const dz2 = dz0.add(2.86)
        const bands = exp(dz0.mul(dz0).mul(-0.18)).add(exp(dz1.mul(dz1).mul(-0.38))).add(exp(dz2.mul(dz2).mul(-0.38)))
        const bounce = exp(pow(abs(facade.sub(7.79)), float(1.62)).mul(-0.25))
          .mul(bands)
          .mul(inHome)
          .mul(float(1.0).sub(uDusk.mul(0.76)))
          .mul(0.28)
        out.addAssign(tint.mul(vec3(1.0, 0.806, 0.56)).mul(bounce))
      })

      return out
    })()

    mat.needsUpdate = true
    return mat
  }

  view.scene.traverse((obj) => {
    if (!obj.material) return
    if (Array.isArray(obj.material)) {
      obj.material = obj.material.map((mm) => wire(mm))
    } else {
      obj.material = wire(obj.material)
    }
  })

  return (mat) => wire(mat)
}
