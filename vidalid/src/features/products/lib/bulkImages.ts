/**
 * Subida masiva de imágenes: relaciona cada archivo con su producto por el
 * nombre del archivo y prepara la imagen (reduce tamaño y peso) antes de subirla.
 */

export interface ImageTarget {
  id: string
  sku: string
  name: string
  imagePath: string | null
}

export type MatchKind = 'sku' | 'name' | 'none' | 'ambiguous'

export interface ImageMatch {
  productId: string | null
  kind: MatchKind
}

/** Minúsculas, sin tildes ni signos: "Cúrcuma + Pimienta" → "curcuma pimienta". */
export function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9ñ]+/g, ' ')
    .trim()
}

/** "t01", "T_1", "t-001" → "T-1" (para comparar códigos sin importar ceros ni separadores). */
function skuKey(value: string): string | null {
  const match = value.toUpperCase().match(/^([A-Z]+)[\s_-]*0*(\d+)$/)
  return match ? `${match[1]}-${match[2]}` : null
}

/** Nombre del archivo sin extensión. */
export function baseName(fileName: string): string {
  return fileName.replace(/\.[^.]+$/, '').trim()
}

/**
 * Busca el producto de un archivo:
 * 1. Por código al inicio del nombre: "T-01.jpg", "t01 higabil.png", "P_09-colageno.webp".
 * 2. Por nombre del producto: "Higabil.jpg", "colageno vidalid.png".
 *    Si el nombre se repite en varias líneas (ej. "Chanca Piedra"), queda "ambiguous"
 *    y hay que elegir el producto a mano (o usar el código).
 */
export function matchImageToProduct(fileName: string, products: ImageTarget[]): ImageMatch {
  const base = baseName(fileName)

  const bySku = new Map<string, string>()
  for (const product of products) {
    const key = skuKey(product.sku.trim())
    if (key) bySku.set(key, product.id)
  }
  // Código al inicio: letras + número, seguido de un separador o fin.
  const head = base.match(/^([A-Za-z]{1,5}[\s_-]*\d{1,4})(?=$|[\s_.-])/)
  const key = head ? skuKey(head[1]) : null
  if (key && bySku.has(key)) return { productId: bySku.get(key)!, kind: 'sku' }

  // El nombre completo del archivo puede ser exactamente el código (ej. "VID-001").
  const exact = products.find((p) => p.sku.trim().toUpperCase() === base.toUpperCase())
  if (exact) return { productId: exact.id, kind: 'sku' }

  const wanted = normalizeText(base)
  if (!wanted) return { productId: null, kind: 'none' }
  const sameName = products.filter((p) => normalizeText(p.name) === wanted)
  if (sameName.length === 1) return { productId: sameName[0].id, kind: 'name' }
  if (sameName.length > 1) return { productId: null, kind: 'ambiguous' }
  return { productId: null, kind: 'none' }
}

export const MAX_SIDE = 1200

/**
 * Reduce la imagen a un máximo de 1200 px por lado y la convierte a WEBP (o JPG
 * si el navegador no puede), para que pese poco y cargue rápido en la tienda.
 */
export async function prepareImage(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height))
  const width = Math.round(bitmap.width * scale)
  const height = Math.round(bitmap.height * scale)

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) throw new Error('No se pudo procesar la imagen.')
  // Fondo blanco: las imágenes PNG con transparencia no quedan negras al pasar a JPG.
  context.fillStyle = '#ffffff'
  context.fillRect(0, 0, width, height)
  context.drawImage(bitmap, 0, 0, width, height)
  bitmap.close()

  const toBlob = (type: string, quality: number) => new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality))
  let blob = await toBlob('image/webp', 0.85)
  let type = 'image/webp'
  if (!blob || blob.type !== 'image/webp') {
    blob = await toBlob('image/jpeg', 0.85)
    type = 'image/jpeg'
  }
  if (!blob) throw new Error('No se pudo procesar la imagen.')
  return new File([blob], `${baseName(file.name)}.${type === 'image/webp' ? 'webp' : 'jpg'}`, { type })
}
