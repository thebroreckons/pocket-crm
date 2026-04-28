import { describe, it, expect } from 'vitest'
import { cn, formatCurrency, formatDate } from '@/lib/utils'

describe('cn', () => {
  it('merges class names with clsx behavior', () => {
    const result = cn('px-4', 'py-2')
    expect(result).toContain('px-4')
    expect(result).toContain('py-2')
  })

  it('handles conditional classes', () => {
    const result = cn('base', false && 'hidden', 'visible')
    expect(result).toContain('base')
    expect(result).not.toContain('hidden')
    expect(result).toContain('visible')
  })

  it('resolves tailwind conflicts via tailwind-merge', () => {
    const result = cn('px-4', 'px-2')
    // px-2 should override px-4 via tailwind-merge
    expect(result).toContain('px-2')
    expect(result).not.toContain('px-4')
  })

  it('handles empty input', () => {
    const result = cn()
    expect(result).toBe('')
  })

  it('handles undefined values', () => {
    const result = cn('foo', undefined, 'bar')
    expect(result).toContain('foo')
    expect(result).toContain('bar')
  })

  it('handles array input', () => {
    const result = cn(['px-4', 'py-2'])
    expect(result).toContain('px-4')
    expect(result).toContain('py-2')
  })
})

describe('formatCurrency', () => {
  it('formats zero correctly', () => {
    expect(formatCurrency(0)).toBe('$0.00')
  })

  it('formats whole dollars', () => {
    expect(formatCurrency(1000)).toBe('$1,000.00')
  })

  it('formats cents', () => {
    expect(formatCurrency(99.99)).toBe('$99.99')
  })

  it('formats large numbers', () => {
    const result = formatCurrency(1234567.89)
    expect(result).toContain('1,234,567.89')
  })
})

describe('formatDate', () => {
  it('formats a Date object', () => {
    const date = new Date('2024-03-15T00:00:00Z')
    const result = formatDate(date)
    expect(result).toContain('Mar')
    expect(result).toContain('15')
    expect(result).toContain('2024')
  })

  it('formats an ISO date string', () => {
    const result = formatDate('2024-06-01T00:00:00Z')
    expect(result).toContain('Jun')
    expect(result).toContain('1')
    expect(result).toContain('2024')
  })
})
