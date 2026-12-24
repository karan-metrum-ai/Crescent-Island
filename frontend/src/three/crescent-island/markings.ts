/* Copyright (c) 2026 Metrum AI. All rights reserved. */
import { CanvasTexture, SRGBColorSpace } from 'three'

const canvasOf = (width: number, height: number) => {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  return { canvas, pen: canvas.getContext('2d')! }
}
const textureOf = (canvas: HTMLCanvasElement) => {
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('Could not load ' + src))
    image.src = src
  })

// Prints the logo in one colour ramp, like the foil on the card.
function logoMark(logo: HTMLImageElement, from: string, to: string) {
  const { canvas, pen } = canvasOf(1024, 404)
  pen.drawImage(logo, 0, 0, 1024, 404)
  pen.globalCompositeOperation = 'source-in'
  const ramp = pen.createLinearGradient(0, 404, 1024, 0)
  ramp.addColorStop(0, from)
  ramp.addColorStop(1, to)
  pen.fillStyle = ramp
  pen.fillRect(0, 0, 1024, 404)
  return textureOf(canvas)
}

function modelMark() {
  const { canvas, pen } = canvasOf(2048, 700)
  const ramp = pen.createLinearGradient(60, 0, 1980, 0)
  ramp.addColorStop(0, '#2b2b2a')
  ramp.addColorStop(0.3, '#3a3a39')
  ramp.addColorStop(0.62, '#a9a9a7')
  ramp.addColorStop(1, '#d6d6d4')
  pen.fillStyle = ramp
  pen.font = '500 840px "Intel One Mono"'
  pen.textBaseline = 'alphabetic'
  const width = pen.measureText('D270').width
  pen.setTransform(1990 / width, 0, 0, 1, 29, 0)
  pen.fillText('D270', 0, 640)
  return textureOf(canvas)
}

function topMark() {
  const { canvas, pen } = canvasOf(512, 256)
  pen.fillStyle = '#ffffff'
  pen.textAlign = 'center'
  pen.font = '800 124px "Inter Variable"'
  pen.fillText('GPU', 256, 118)
  pen.font = '500 116px "Intel One Mono"'
  pen.fillText('D270', 256, 226)
  return textureOf(canvas)
}

// Layout follows Intel's package picture: memory interfaces round the edge,
// two groups of compute above and below the shared cache.
function dieMark() {
  const { canvas, pen } = canvasOf(680, 1024)
  const block = (x: number, y: number, w: number, h: number, light: number) => {
    pen.fillStyle = `hsl(222 88% ${light}%)`
    pen.fillRect(x, y, w, h)
    pen.strokeStyle = 'rgba(160, 200, 255, .22)'
    pen.lineWidth = 1
    for (let i = x + 6; i < x + w; i += 7) {
      pen.beginPath()
      pen.moveTo(i, y + 3)
      pen.lineTo(i, y + h - 3)
      pen.stroke()
    }
  }
  pen.fillStyle = '#0b1f7a'
  pen.fillRect(0, 0, 680, 1024)
  for (let i = 0; i < 16; i++) {
    const y = 6 + i * 60
    block(6, y, 66, 54, 52 + (i % 3) * 3)
    block(608, y, 66, 54, 52 + ((i + 1) % 3) * 3)
  }
  for (let i = 0; i < 8; i++) block(80 + i * 65, 6, 59, 50, 56 + (i % 2) * 4)
  for (const top of [106, 590]) {
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) block(112 + col * 115, top + row * 78, 109, 72, 54 + ((row + col) % 3) * 4)
    }
  }
  block(136, 426, 410, 156, 63)
  block(112, 928, 224, 90, 45)
  block(342, 928, 226, 90, 42)
  return textureOf(canvas)
}

async function drawMarkings() {
  const [logo] = await Promise.all([
    loadImage(`${import.meta.env.BASE_URL}brand/intel-logo.svg`),
    document.fonts.load('500 100px "Intel One Mono"', 'D270'),
    document.fonts.load('800 100px "Inter Variable"', 'GPU'),
  ])
  return {
    logoFoil: logoMark(logo, '#ffffff', '#9c9c9a'),
    logoWhite: logoMark(logo, '#ffffff', '#ffffff'),
    model: modelMark(),
    top: topMark(),
    die: dieMark(),
  }
}

export type Markings = Awaited<ReturnType<typeof drawMarkings>>

let markings: Promise<Markings> | undefined
export const loadMarkings = () => (markings ??= drawMarkings())
