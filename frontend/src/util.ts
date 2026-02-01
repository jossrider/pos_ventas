export function formatCurrency(amount: number) {
  return new Intl.NumberFormat('es-PY', { style: 'currency', currency: 'PYG' }).format(amount)
}

export function isValidPage(value: number) {
  if (value == null) {
    return false
  }
  if (typeof value !== 'number' && isNaN(value)) {
    return false
  }
  if (value <= 0) {
    return false
  }
  if (!Number.isInteger(value)) {
    return false
  }
  return true
}

export function getImagePath(image: string) {
  const cloudinaryBaseURL = 'https://res.cloudinary.com'
  if (image.startsWith(cloudinaryBaseURL)) {
    return image
  } else {
    if (process.env.API_URL) {
      return `${process.env.API_URL}/img/${image}`
    } else {
      return `${process.env.NEXT_PUBLIC_API_URL}/img/${image}`
    }
  }
}

export const isAvailable = (inventory: number) => inventory > 0
