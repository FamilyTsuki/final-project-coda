const MAX_SIZE = 600
const QUALITY = 0.75

export async function compressImage(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file)
  let width = bitmap.width
  let height = bitmap.height
  if (width > MAX_SIZE) {
    height = Math.round((height * MAX_SIZE) / width)
    width = MAX_SIZE
  }
  if (height > MAX_SIZE) {
    width = Math.round((width * MAX_SIZE) / height)
    height = MAX_SIZE
  }

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) {
    throw new Error('Compression de l’image impossible.')
  }
  context.drawImage(bitmap, 0, 0, width, height)
  bitmap.close()

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob && blob.type === 'image/webp') {
          resolve(blob)
          return
        }
        reject(new Error('Ce navigateur ne sait pas compresser en WebP.'))
      },
      'image/webp',
      QUALITY,
    )
  })
}
