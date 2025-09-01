import { randomInt, createHash } from 'crypto'

export function generateOtp(length = 6) {
  // 6 dígitos
  const min = 10 ** (length - 1)
  const max = 10 ** length - 1
  return String(randomInt(min, max))
}

export function hashOtp(otp: string) {
  return createHash('sha256').update(otp).digest('hex')
}