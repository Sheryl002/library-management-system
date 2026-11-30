// NestJS returns either a string or an array of validation messages.
export function getErrorMessage(data, fallback) {
  const message = data?.message
  if (Array.isArray(message)) return message.join('. ')
  if (typeof message === 'string' && message) return message
  return fallback
}