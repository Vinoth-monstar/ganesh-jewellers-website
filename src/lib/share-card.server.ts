// Deterministic brand artwork. No browser renderer, font download or external image service is needed.
type Colour = readonly [number, number, number]
type Stroke = readonly number[]
const letters: Record<string, Stroke[]> = {
  A: [[0,10,3,0,6,10],[1,6,5,6]], B: [[0,10,0,0,4,0,6,2,6,3,4,5,0,5],[4,5,6,7,6,8,4,10,0,10]],
  C: [[6,1,4,0,2,0,0,2,0,8,2,10,4,10,6,9]], D: [[0,10,0,0,3,0,6,3,6,7,3,10,0,10]],
  E: [[6,0,0,0,0,10,6,10],[0,5,4.8,5]], F: [[6,0,0,0,0,10],[0,5,4.8,5]],
  G: [[6,2,4,0,2,0,0,2,0,8,2,10,6,10,6,6,3.8,6]], H: [[0,0,0,10],[6,0,6,10],[0,5,6,5]],
  I: [[1,0,5,0],[3,0,3,10],[1,10,5,10]], J: [[1,0,6,0,6,8,4,10,2,10,0,8]],
  K: [[0,0,0,10],[6,0,0,5,6,10]], L: [[0,0,0,10,6,10]], M: [[0,10,0,0,3,5,6,0,6,10]],
  N: [[0,10,0,0,6,10,6,0]], O: [[2,0,4,0,6,2,6,8,4,10,2,10,0,8,0,2,2,0]],
  P: [[0,10,0,0,4,0,6,2,6,3,4,5,0,5]], Q: [[2,0,4,0,6,2,6,8,4,10,2,10,0,8,0,2,2,0],[4,7,7,11]],
  R: [[0,10,0,0,4,0,6,2,6,3,4,5,0,5],[3,5,6,10]], S: [[6,1,4,0,2,0,0,2,0,3,2,5,4,5,6,7,6,8,4,10,2,10,0,9]],
  T: [[0,0,6,0],[3,0,3,10]], U: [[0,0,0,8,2,10,4,10,6,8,6,0]], V: [[0,0,3,10,6,0]],
  W: [[0,0,1,10,3,5,5,10,6,0]], X: [[0,0,6,10],[6,0,0,10]], Y: [[0,0,3,5,6,0],[3,5,3,10]], Z: [[0,0,6,0,0,10,6,10]],
  '1': [[1,2,3,0,3,10],[1,10,5,10]], '9': [[6,5,2,5,0,3,0,2,2,0,4,0,6,2,6,8,4,10,1,10]],
  '5': [[6,0,0,0,0,5,4,5,6,7,6,8,4,10,1,10,0,9]], '3': [[0,1,2,0,4,0,6,2,6,3,4,5,2,5],[4,5,6,7,6,8,4,10,2,10,0,9]],
  '-': [[1,5,5,5]],
}

function concat(parts: Uint8Array[]): Uint8Array<ArrayBuffer> {
  const result = new Uint8Array(parts.reduce((total, part) => total + part.length, 0))
  let offset = 0
  for (const part of parts) { result.set(part, offset); offset += part.length }
  return result
}
function uint32(value: number): Uint8Array<ArrayBuffer> {
  const result = new Uint8Array(4)
  new DataView(result.buffer).setUint32(0, value)
  return result
}
function chunk(type: string, data: Uint8Array): Uint8Array<ArrayBuffer> {
  const body = concat([new TextEncoder().encode(type), data])
  let crc = 0xffffffff
  for (const value of body) {
    crc ^= value
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0)
  }
  return concat([uint32(data.length), body, uint32((crc ^ 0xffffffff) >>> 0)])
}

export async function makeShareCard(): Promise<Uint8Array<ArrayBuffer>> {
  const width = 1200, height = 630
  const cream: Colour = [251,243,228], maroon: Colour = [122,30,44], gold: Colour = [184,138,62]
  const pixels = new Uint8Array(width * height * 3)
  for (let i = 0; i < pixels.length; i += 3) pixels.set(cream, i)
  function line(x1: number, y1: number, x2: number, y2: number, colour: Colour, weight = 1.5) {
    const dx = x2 - x1, dy = y2 - y1, length = dx * dx + dy * dy
    const pad = weight / 2 + 1
    for (let y = Math.max(0, Math.floor(Math.min(y1,y2) - pad)); y <= Math.min(height - 1, Math.ceil(Math.max(y1,y2) + pad)); y++) {
      for (let x = Math.max(0, Math.floor(Math.min(x1,x2) - pad)); x <= Math.min(width - 1, Math.ceil(Math.max(x1,x2) + pad)); x++) {
        const t = length ? Math.max(0, Math.min(1, ((x-x1)*dx+(y-y1)*dy)/length)) : 0
        const alpha = Math.max(0, Math.min(1, weight/2+.5-Math.hypot(x-x1-t*dx, y-y1-t*dy)))
        const at = (y * width + x) * 3
        for (let c = 0; c < 3; c++) pixels[at+c] = Math.round(pixels[at+c]! * (1-alpha) + colour[c]! * alpha)
      }
    }
  }
  function text(value: string, y: number, size: number, spacing: number, colour = maroon) {
    const scale = size / 10, advance = 6 * scale + spacing
    const left = (width - value.length * advance + spacing) / 2
    for (let i = 0; i < value.length; i++) for (const path of letters[value[i]!] ?? []) {
      for (let p = 0; p < path.length - 2; p += 2) line(left+i*advance+path[p]!*scale,y+path[p+1]!*scale,left+i*advance+path[p+2]!*scale,y+path[p+3]!*scale,colour,Math.max(1.2,size*.035))
    }
  }
  for (const inset of [24,34]) {
    line(inset,inset,width-inset,inset,gold,1)
    line(inset,height-inset,width-inset,height-inset,gold,1)
    line(inset,inset,inset,height-inset,gold,1)
    line(width-inset,inset,width-inset,height-inset,gold,1)
  }
  // A quiet stepped temple motif echoes the site's heritage ornament.
  for (let tier = 0; tier < 6; tier++) {
    const half = 12+tier*9, y = 82+tier*20
    line(600-half,y,600+half,y,gold)
    line(600-half,y,600-half,y+13,gold)
    line(600+half,y,600+half,y+13,gold)
    line(600-half,y+13,600+half,y+13,gold)
  }
  line(600,60,600,79,gold); line(594,70,606,70,gold)
  line(528,204,672,204,gold); line(520,210,680,210,gold)
  text('GANESH',256,70,19)
  text('JEWELLERS',356,34,15)
  line(470,427,730,427,gold,1)
  text('THE TRUSTED SOUTH INDIAN',459,17,4)
  text('FAMILY JEWELLER',492,17,4)
  text('DHARAVI MUMBAI - SINCE 1953',554,13,3)
  const scanlines = new Uint8Array(height * (width * 3 + 1))
  for (let y = 0; y < height; y++) scanlines.set(pixels.subarray(y*width*3,(y+1)*width*3),y*(width*3+1)+1)
  const compressed = await new Response(new Blob([scanlines]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer()
  const header = concat([uint32(width),uint32(height),new Uint8Array([8,2,0,0,0])])
  return concat([new Uint8Array([137,80,78,71,13,10,26,10]),chunk('IHDR',header),chunk('IDAT',new Uint8Array(compressed)),chunk('IEND',new Uint8Array())])
}
