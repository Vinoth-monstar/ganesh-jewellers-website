import { photoProblem } from '@/lib/inputs'

export async function compressPhotos(files: File[]): Promise<File[]> {
  const problem = photoProblem(files)
  if (problem) throw new Error(problem)
  const result: File[] = []
  for (const file of files) {
    let bitmap: ImageBitmap | null = null
    try { bitmap = await createImageBitmap(file) } catch {
      if (/\.hei[cf]$/i.test(file.name)) { result.push(file); continue }
      throw new Error('One photo could not be opened. Please choose a different JPG or PNG photo.')
    }
    try {
      const ratio = Math.min(1, 1800 / Math.max(bitmap.width, bitmap.height))
      const canvas = document.createElement('canvas')
      canvas.width = Math.max(1, Math.round(bitmap.width * ratio))
      canvas.height = Math.max(1, Math.round(bitmap.height * ratio))
      const context = canvas.getContext('2d')
      if (!context) throw new Error('Photo preparation is unavailable in this browser. Try a different browser or send the photo on WhatsApp.')
      context.fillStyle = '#FBF3E4'
      context.fillRect(0, 0, canvas.width, canvas.height)
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
      const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(value => value ? resolve(value) : reject(new Error('We could not prepare that photo. Please choose another.')), 'image/jpeg', .82))
      result.push(new File([blob], `${file.name.replace(/\.[^.]+$/, '')}.jpg`, { type: 'image/jpeg' }))
    } finally { bitmap.close() }
  }
  return result
}
