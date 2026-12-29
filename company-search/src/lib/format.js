export function formatCapital(value) {
  const amount = Number(value)
  const [unit, label] = amount >= 1e7 ? [1e7, 'Cr'] : [1e5, 'L']
  return `₹${(amount / unit).toLocaleString('en-IN', { maximumFractionDigits: 2 })} ${label}`
}

export function formatDate(value) {
  return new Date(value).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
  })
}
