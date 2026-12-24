/* Copyright (c) 2026 Metrum AI. All rights reserved. */
import { CanvasTexture, RepeatWrapping, SRGBColorSpace, TextureLoader, type Texture } from 'three'
import { BOARD, CPU, MEMORY_X, MEMORY_Z } from './layout'

type Pen = CanvasRenderingContext2D
function paint(width: number, height: number, draw: (pen: Pen) => void, data = false): Texture {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  draw(canvas.getContext('2d')!)
  const texture = new CanvasTexture(canvas)
  if (!data) texture.colorSpace = SRGBColorSpace
  // Mipmaps and anisotropy are what keep fine patterns calm while the camera moves.
  texture.anisotropy = 16
  return texture
}

/** Repeatable noise, so the board looks the same on every visit. */
function dice(seed: number) {
  let n = seed
  return () => {
    n = (n * 16807) % 2147483647
    return n / 2147483647
  }
}

/** One fin and one gap. */
export const fins = () => {
  const texture = paint(64, 4, (pen) => {
    const ramp = pen.createLinearGradient(0, 0, 64, 0)
    ramp.addColorStop(0, '#7d776e')
    ramp.addColorStop(0.42, '#867f76')
    ramp.addColorStop(0.52, '#ffffff')
    ramp.addColorStop(0.9, '#e8e4dc')
    ramp.addColorStop(1, '#7d776e')
    pen.fillStyle = ramp
    pen.fillRect(0, 0, 64, 4)
  })
  texture.wrapS = texture.wrapT = RepeatWrapping
  return texture
}

/** Fine rolling marks in sheet metal, as roughness. */
export const grain = () => {
  const texture = paint(512, 512, (pen) => {
    const roll = dice(7)
    pen.fillStyle = '#d2d2d2'
    pen.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 2600; i++) {
      const tone = 180 + roll() * 70
      pen.fillStyle = `rgb(${tone} ${tone} ${tone} / 35%)`
      pen.fillRect(roll() * 512, roll() * 512, 30 + roll() * 180, 1)
    }
  }, true)
  texture.wrapS = texture.wrapT = RepeatWrapping
  return texture
}

/** The main board, with the soft shade each large part throws around its foot already painted in. */
export const board = (feet: readonly (readonly [number, number, number, number])[]) =>
  paint(2048, Math.round((2048 * BOARD.d) / BOARD.w), (pen) => {
    const k = 2048 / BOARD.w
    const px = (x: number) => (x - BOARD.x + BOARD.w / 2) * k
    const pz = (z: number) => (z - BOARD.z + BOARD.d / 2) * k
    const { width, height } = pen.canvas
    const roll = dice(42)
    pen.fillStyle = '#0b4a31'
    pen.fillRect(0, 0, width, height)

    // Traces: bundles that fan out from the processor and run along the board.
    pen.lineWidth = 1.6
    pen.strokeStyle = 'rgb(58 150 104 / 42%)'
    for (let bundle = 0; bundle < 44; bundle++) {
      let x = roll() * width
      let y = roll() * height
      const lanes = 4 + Math.floor(roll() * 9)
      const dx = roll() > 0.5 ? 1 : -1
      const run = 80 + roll() * 420
      const slant = 30 + roll() * 110
      for (let lane = 0; lane < lanes; lane++) {
        pen.beginPath()
        pen.moveTo(x, y)
        pen.lineTo(x, y + run)
        pen.lineTo(x + dx * slant, y + run + slant)
        pen.lineTo(x + dx * slant, y + run + slant + 160)
        pen.stroke()
        x += 5
        y += dx * -2
      }
    }
    for (let i = 0; i < 2600; i++) {
      pen.fillStyle = roll() > 0.5 ? 'rgb(200 180 110 / 55%)' : 'rgb(150 205 175 / 40%)'
      pen.fillRect(roll() * width, roll() * height, 3, 3)
    }

    // Surface parts: resistors, capacitors and small chips in tidy groups.
    for (let group = 0; group < 120; group++) {
      const x = roll() * width
      const y = roll() * height
      const across = roll() > 0.5
      const count = 3 + Math.floor(roll() * 9)
      for (let i = 0; i < count; i++) {
        const [cx, cy] = across ? [x + i * 15, y] : [x, y + i * 15]
        pen.fillStyle = '#c9c6ba'
        pen.fillRect(cx, cy, across ? 7 : 14, across ? 14 : 7)
        pen.fillStyle = group % 3 ? '#3b3026' : '#17191b'
        pen.fillRect(cx + (across ? 0 : 3.5), cy + (across ? 3.5 : 0), 7, 7)
      }
      pen.strokeStyle = 'rgb(235 240 236 / 45%)'
      pen.lineWidth = 1.2
      pen.strokeRect(x - 6, y - 6, across ? count * 15 + 8 : 26, across ? 26 : count * 15 + 8)
    }
    for (let i = 0; i < 46; i++) {
      const s = 22 + roll() * 46
      const x = roll() * width
      const y = roll() * height
      pen.fillStyle = '#b8bcb6'
      pen.fillRect(x - 4, y - 4, s + 8, s + 8)
      pen.fillStyle = '#15181a'
      pen.fillRect(x, y, s, s)
      pen.fillStyle = 'rgb(255 255 255 / 30%)'
      pen.fillRect(x + s * 0.2, y + s * 0.4, s * 0.6, 2)
    }
    // Memory slot names, as printed on the board.
    pen.fillStyle = 'rgb(240 245 242 / 80%)'
    pen.font = '600 20px "Inter Variable", sans-serif'
    pen.textAlign = 'center'
    MEMORY_X.forEach((x, i) => pen.fillText(`A${i + 1}`, px(x), pz(MEMORY_Z + 8)))

    // Soft contact shade.
    pen.fillStyle = 'rgb(0 14 8 / 78%)'
    pen.shadowColor = 'rgb(0 14 8)'
    pen.shadowBlur = 46
    for (const [x, z, w, d] of [...feet, [CPU.x, CPU.z, 10, 15.5] as const]) pen.fillRect(px(x - w / 2), pz(z - d / 2), w * k, d * k)
    pen.shadowBlur = 0
  })

/** The service label on the drive cover. Shapes only stand in for the diagrams. */
export const serviceLabel = () =>
  paint(2048, 768, (pen) => {
    pen.fillStyle = '#eceeef'
    pen.fillRect(0, 0, 2048, 768)
    const sheet = (x: number, w: number, title: string) => {
      pen.strokeStyle = '#2a2d30'
      pen.lineWidth = 3
      pen.strokeRect(x, 10, w, 748)
      pen.fillStyle = '#1b1d1f'
      pen.fillRect(x, 10, w, 62)
      pen.fillStyle = '#ffffff'
      pen.font = '600 34px "Inter Variable", sans-serif'
      pen.fillText(title, x + 18, 53)
    }
    const lines = (x: number, y: number, w: number, count: number) => {
      pen.fillStyle = '#8d9296'
      for (let i = 0; i < count; i++) pen.fillRect(x, y + i * 24, w * (i === count - 1 ? 0.6 : 1), 6)
    }
    sheet(10, 480, 'Service tag')
    lines(40, 110, 280, 7)
    pen.fillStyle = '#25282b'
    const roll = dice(11)
    for (let i = 0; i < 21; i++) for (let j = 0; j < 21; j++) if (roll() > 0.5) pen.fillRect(120 + i * 12, 440 + j * 12, 12, 12)
    sheet(490, 830, 'Configuration and layout')
    for (let i = 0; i < 6; i++) {
      pen.strokeStyle = '#6f757a'
      pen.lineWidth = 2
      pen.strokeRect(540 + i * 122, 120, 112, 160)
    }
    for (let row = 0; row < 5; row++) {
      lines(540, 340 + row * 74, 150, 2)
      for (let i = 0; i < 5; i++) {
        pen.fillStyle = (i + row) % 4 ? '#e8743b' : '#d5d8da'
        pen.fillRect(730 + i * 108, 336 + row * 74, 96, 30)
      }
    }
    sheet(1320, 400, 'Front lights')
    for (let i = 0; i < 3; i++) {
      pen.strokeStyle = '#33373a'
      pen.strokeRect(1360 + i * 116, 130, 84, 200)
      pen.fillStyle = ['#c9cdd0', '#3c8fd8', '#e0a526'][i]
      pen.fillRect(1430 + i * 116, 140, 10, 180)
    }
    lines(1360, 390, 320, 8)
    pen.fillStyle = '#f2ce1b'
    pen.fillRect(1730, 10, 308, 330)
    pen.fillStyle = '#17191b'
    pen.beginPath()
    pen.moveTo(1884, 70)
    pen.lineTo(1960, 200)
    pen.lineTo(1808, 200)
    pen.closePath()
    pen.fill()
    pen.font = '700 44px "Inter Variable", sans-serif'
    pen.textAlign = 'center'
    pen.fillText('CAUTION', 1884, 280)
    pen.textAlign = 'left'
    lines(1750, 390, 260, 13)
  })

/** Top of a fan module: airflow arrow and a yellow number tag. */
export const fanLabel = () =>
  paint(256, 256, (pen) => {
    pen.fillStyle = '#1d1f21'
    pen.fillRect(0, 0, 256, 256)
    pen.fillStyle = '#d9b51d'
    pen.fillRect(36, 176, 112, 34)
    pen.fillStyle = '#1d1f21'
    pen.fillRect(48, 188, 70, 9)
    pen.fillStyle = '#5b6065'
    pen.beginPath()
    pen.moveTo(128, 34)
    pen.lineTo(166, 82)
    pen.lineTo(140, 82)
    pen.lineTo(140, 138)
    pen.lineTo(116, 138)
    pen.lineTo(116, 82)
    pen.lineTo(90, 82)
    pen.closePath()
    pen.fill()
  })

/** Black film on top of a riser cage, with its instruction label. */
export const riserLabel = () =>
  paint(512, 1024, (pen) => {
    pen.fillStyle = '#1b1d1f'
    pen.fillRect(0, 0, 512, 1024)
    pen.fillStyle = '#eceeef'
    pen.fillRect(56, 60, 400, 230)
    pen.strokeStyle = '#7b8085'
    pen.lineWidth = 4
    pen.strokeRect(86, 100, 150, 130)
    pen.strokeRect(276, 100, 150, 130)
    pen.fillStyle = '#3c8fd8'
    pen.fillRect(130, 140, 34, 34)
    pen.fillRect(330, 180, 60, 14)
    pen.fillStyle = '#a7adb3'
    pen.fillRect(0, 390, 512, 110)
    pen.fillStyle = '#d8dbde'
    pen.font = '700 62px "Inter Variable", sans-serif'
    pen.textAlign = 'center'
    pen.fillText('RISER 1', 256, 720)
  })

/** Rating plate on a power supply. */
export const powerLabel = () =>
  paint(512, 1024, (pen) => {
    pen.fillStyle = '#eef0f1'
    pen.fillRect(0, 0, 512, 1024)
    pen.fillStyle = '#17191b'
    pen.fillRect(0, 0, 512, 120)
    pen.fillStyle = '#7d8286'
    for (let i = 0; i < 22; i++) pen.fillRect(40, 170 + i * 30, i % 5 ? 420 : 300, 8)
    pen.strokeStyle = '#17191b'
    pen.lineWidth = 4
    pen.strokeRect(40, 860, 432, 130)
    for (let i = 0; i < 40; i++) if (i % 3) pen.fillRect(60 + i * 10, 880, 5, 90)
  })

/** Assembly note on top of the processor's heatsink. */
export const heatsinkLabel = () =>
  paint(512, 768, (pen) => {
    pen.fillStyle = '#232527'
    pen.fillRect(0, 0, 512, 768)
    pen.fillStyle = '#e6e8ea'
    pen.fillRect(140, 250, 232, 300)
    pen.fillStyle = '#e0b81c'
    pen.beginPath()
    pen.moveTo(256, 350)
    pen.lineTo(296, 424)
    pen.lineTo(216, 424)
    pen.closePath()
    pen.fill()
    pen.strokeStyle = '#a9adb1'
    pen.lineWidth = 5
    for (const [x, y] of [[80, 120], [432, 120], [80, 660], [432, 660]]) {
      pen.beginPath()
      pen.moveTo(x, y)
      pen.lineTo(x, y < 384 ? 240 : 560)
      pen.lineTo(x < 256 ? 140 : 372, y < 384 ? 300 : 500)
      pen.stroke()
    }
    pen.fillStyle = '#e6e8ea'
    pen.beginPath()
    pen.moveTo(256, 70)
    pen.lineTo(300, 130)
    pen.lineTo(272, 130)
    pen.lineTo(272, 190)
    pen.lineTo(240, 190)
    pen.lineTo(240, 130)
    pen.lineTo(212, 130)
    pen.closePath()
    pen.fill()
  })

/** Everything printed or punched behind the bezel: vents above, drive markings below. */
export const front = () =>
  paint(2048, 410, (pen) => {
    pen.fillStyle = '#141618'
    pen.fillRect(0, 0, 2048, 410)
    for (let x = 6; x < 2048; x += 21)
      for (let y = 8; y < 190; y += 21) {
        pen.fillStyle = '#25282b'
        pen.fillRect(x - 2, y - 2, 21, 21)
        pen.fillStyle = '#030404'
        pen.beginPath()
        pen.roundRect(x, y, 15, 15, 4)
        pen.fill()
      }
    const bay = 2048 / 5.2
    const drives = [0, 1, 3, 4].map((i) => (i < 2 ? i * bay : 2048 - (5 - i) * bay))
    for (const x of drives) {
      pen.fillStyle = '#6d7276'
      pen.fillRect(x + bay - 5, 200, 4, 210)
      for (let row = 0; row < 4; row++) {
        const y = 206 + row * 51
        pen.fillStyle = '#26292c'
        pen.fillRect(x + 8, y, bay - 18, 43)
        pen.fillStyle = '#33373b'
        pen.fillRect(x + 8, y, bay - 18, 4)
        pen.fillStyle = '#1a1c1e'
        pen.fillRect(x + 112, y + 6, bay - 130, 33)
        pen.strokeStyle = '#e8641b'
        pen.lineWidth = 6
        for (let c = 0; c < 3; c++) {
          pen.beginPath()
          pen.moveTo(x + 50 + c * 14, y + 8)
          pen.lineTo(x + 38 + c * 14, y + 22)
          pen.lineTo(x + 50 + c * 14, y + 36)
          pen.stroke()
        }
        pen.fillStyle = '#8f959a'
        pen.font = '500 19px "Inter Variable", sans-serif'
        pen.fillText('SSD', x + 126, y + 29)
        pen.fillStyle = '#54e07d'
        pen.beginPath()
        pen.arc(x + 262, y + 22, 4.5, 0, 7)
        pen.fill()
      }
    }
    // Boot module in the middle bay.
    const mid = 1024 - bay * 0.55
    pen.fillStyle = '#1b1e20'
    pen.fillRect(mid, 206, bay * 1.1, 200)
    pen.strokeStyle = '#8c9297'
    pen.lineWidth = 4
    pen.strokeRect(mid + 26, 250, bay * 1.1 - 52, 92)
    pen.fillStyle = '#e8641b'
    pen.fillRect(mid + 36, 262, 24, 68)
    pen.fillRect(1030, 262, 24, 68)
    pen.fillStyle = '#54e07d'
    pen.fillRect(mid + 100, 290, 9, 9)
    pen.fillRect(1100, 290, 9, 9)
  })

/** Soft shadow on the table. A picture of a shadow costs one quad and never flickers. */
export const floorShadow = () =>
  paint(512, 512, (pen) => {
    pen.filter = 'blur(26px)'
    pen.fillStyle = 'rgb(8 16 28 / 62%)'
    pen.fillRect(106, 86, 300, 340)
    pen.filter = 'blur(8px)'
    pen.fillStyle = 'rgb(8 16 28 / 60%)'
    pen.fillRect(124, 104, 264, 304)
  })

let wordmark: Promise<Texture> | undefined
/** Dell's own white wordmark, for the middle of the bezel. */
export const loadWordmark = () =>
  (wordmark ??= new TextureLoader().loadAsync(`${import.meta.env.BASE_URL}brand/dell-wordmark-white.png`).then((texture) => {
    texture.colorSpace = SRGBColorSpace
    texture.anisotropy = 16
    return texture
  }))
