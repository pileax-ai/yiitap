import { describe, it, expect } from 'vitest'
import { cx } from '../utils/cx'
import { convertShortcut } from '../utils/convert'
import { reduceUrlMeta } from '../utils/embed'

describe('Sample Test Suite', () => {
  it('cx builds class names', () => {
    expect(cx('a', { b: true, c: false }, ['d', null])).toBe('a b d')
  })

  it('convertShortcut converts modifiers', () => {
    const result = convertShortcut('mod+b')
    expect(result.endsWith('+B')).toBe(true)
  })

  it('reduceUrlMeta detects media types', () => {
    expect(reduceUrlMeta('https://example.com/a.png').type).toBe('image')
    expect(reduceUrlMeta('https://example.com/a.mp4').type).toBe('video')
    expect(reduceUrlMeta('https://example.com/a.mp3').type).toBe('audio')
  })
})
