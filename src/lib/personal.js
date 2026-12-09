// Helpers shared by the personal card page and its editor.

export function slugify(text = '') {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
}

export function getInitials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('')
}

const BLOCKED = /^\s*(javascript|data|vbscript):/i

// Turns what a person typed (a link, a @handle or a phone number) into a safe https link.
export function normalizeUrl(platform = 'custom', value = '', whatsappNumber = '') {
  const v = (value || '').trim()
  if (BLOCKED.test(v)) return '#'

  if (platform === 'whatsapp') {
    if (/^https?:\/\//i.test(v)) return v
    const digits = (v || whatsappNumber || '').replace(/\D/g, '')
    return digits ? `https://wa.me/${digits}` : '#'
  }

  if (!v) return '#'
  if (/^https?:\/\//i.test(v)) return v

  const isHandle = !/[./]/.test(v)
  if (isHandle) {
    const handle = v.replace(/^@/, '')
    if (platform === 'instagram') return `https://instagram.com/${handle}`
    if (platform === 'tiktok') return `https://www.tiktok.com/@${handle}`
    if (platform === 'facebook') return `https://facebook.com/${handle}`
    if (platform === 'linkedin') return `https://www.linkedin.com/in/${handle}`
  }
  return `https://${v.replace(/^\/+/, '')}`
}

const esc = (value = '') =>
  String(value).replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;')

// A .vcf file: phones offer to add it straight to the contacts.
export function buildVcf(profile, links = [], cardUrl = '') {
  const name = (profile.full_name || '').trim()
  const parts = name.split(/\s+/)
  const family = parts.length > 1 ? parts[parts.length - 1] : ''
  const given = parts.length > 1 ? parts.slice(0, -1).join(' ') : parts[0] || ''

  const lines = ['BEGIN:VCARD', 'VERSION:3.0', `FN:${esc(name)}`, `N:${esc(family)};${esc(given)};;;`]
  if (profile.role_title) lines.push(`TITLE:${esc(profile.role_title)}`)

  const raw = (profile.whatsapp_number || '').trim()
  const digits = raw.replace(/\D/g, '')
  if (digits) lines.push(`TEL;TYPE=CELL:${raw.startsWith('+') || digits.length >= 10 ? '+' : ''}${digits}`)

  const site = links.find((l) => l.platform === 'website' && l.url)
  if (site) lines.push(`URL:${normalizeUrl('website', site.url)}`)
  if (cardUrl) lines.push(`URL:${cardUrl}`)
  if (profile.bio) lines.push(`NOTE:${esc(profile.bio)}`)
  lines.push('END:VCARD')
  return lines.join('\r\n')
}

// Crops to a square and shrinks the photo, so cards stay fast on mobile data.
export async function resizeImage(file, size = 512) {
  let bitmap
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  } catch {
    bitmap = await createImageBitmap(file)
  }
  const side = Math.min(bitmap.width, bitmap.height)
  const sx = (bitmap.width - side) / 2
  const sy = (bitmap.height - side) / 2
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  canvas.getContext('2d').drawImage(bitmap, sx, sy, side, side, 0, 0, size, size)
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', 0.86))
  if (!blob) throw new Error('Image processing failed')
  return blob
}
