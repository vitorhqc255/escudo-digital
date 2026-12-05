import { createWorker, OEM } from 'tesseract.js'
import workerPath from 'tesseract.js/dist/worker.min.js?url'
import corePath from 'tesseract.js-core/tesseract-core-lstm.wasm.js?url'
import languageModel from '@tesseract.js-data/por/4.0.0_best_int/por.traineddata.gz?url'
import { extractPrint } from './emailAnalysis'

function preparePrint(bitmap: ImageBitmap, sourceWidth: number, sourceHeight: number, maxScale: number, darkenText = false) {
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d', { alpha: false, willReadFrequently: true })
  if (!context) throw new Error('Canvas indisponível')
  // Limita o uso de memória com prints muito grandes.
  const scale = Math.min(maxScale, 8192 / Math.max(sourceWidth, sourceHeight), Math.sqrt(16_000_000 / (sourceWidth * sourceHeight)))
  canvas.width = Math.max(1, Math.floor(sourceWidth * scale))
  canvas.height = Math.max(1, Math.floor(sourceHeight * scale))
  context.fillStyle = '#fff'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.imageSmoothingQuality = 'high'
  context.drawImage(bitmap, 0, 0, sourceWidth, sourceHeight, 0, 0, canvas.width, canvas.height)

  const { width, height } = canvas
  const pixels = context.getImageData(0, 0, width, height)
  const gray = new Uint8Array(width * height)
  for (let i = 0; i < gray.length; i++) {
    const offset = i * 4
    gray[i] = Math.round(pixels.data[offset] * .299 + pixels.data[offset + 1] * .587 + pixels.data[offset + 2] * .114)
  }
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x
      let value = gray[i]
      if (x > 0 && x < width - 1 && y > 0 && y < height - 1) {
        const neighbors = (gray[i - 1] + gray[i + 1] + gray[i - width] + gray[i + width]) / 4
        value += .25 * (value - neighbors)
      }
      const contrast = darkenText ? (value - 255) * 1.25 + 255 : (value - 128) * 1.15 + 128
      pixels.data[i * 4] = pixels.data[i * 4 + 1] = pixels.data[i * 4 + 2] = contrast
    }
  }
  context.putImageData(pixels, 0, 0)
  return canvas
}

export async function readPrint(image: File, progress: (value: number) => void, signal: AbortSignal) {
  signal.throwIfAborted()
  let start = 20
  let end = 20
  const modelUrl = new URL(languageModel, location.href)
  const worker = await createWorker('por', OEM.LSTM_ONLY, {
    workerPath,
    corePath,
    langPath: new URL('.', modelUrl).href.replace(/\/$/, ''),
    workerBlobURL: false,
    cacheMethod: 'none',
    errorHandler: () => { /* A operação de reconhecimento rejeita sua promessa. */ },
    logger: ({ status, progress: fraction }) => {
      if (status === 'recognizing text') progress(start + Math.round(fraction * (end - start)))
    },
  })
  let rejectAbort: ((reason: unknown) => void) | undefined
  const aborted = new Promise<never>((_, reject) => { rejectAbort = reject })
  const cancel = () => rejectAbort?.(signal.reason)
  signal.addEventListener('abort', cancel, { once: true })

  async function recognize(canvas: HTMLCanvasElement, nextEnd: number) {
    start = end
    end = nextEnd
    progress(start)
    try {
      const result = await Promise.race([worker.recognize(canvas), aborted])
      signal.throwIfAborted()
      return result.data.text
    } finally {
      canvas.width = 0
    }
  }

  try {
    signal.throwIfAborted()
    const bitmap = await createImageBitmap(image)
    try {
      signal.throwIfAborted()
      const { width, height } = bitmap
      const header = await recognize(preparePrint(bitmap, width, Math.ceil(height / 4), 3), 40)
      let corner = ''
      if (!extractPrint('', header).sender) {
        try {
          corner = await recognize(preparePrint(bitmap, Math.ceil(width * .45), Math.ceil(height * .4), 3, true), 65)
        } catch {
          signal.throwIfAborted()
        }
      }
      const text = await recognize(preparePrint(bitmap, width, height, 2), 100)
      return extractPrint(text, header, corner)
    } finally {
      bitmap.close()
    }
  } finally {
    signal.removeEventListener('abort', cancel)
    await worker.terminate()
  }
}
