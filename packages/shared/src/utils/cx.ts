/**
 * Tiny className helper, the React counterpart of Vue's `:class="[...]"` bindings.
 *
 * Accepts strings, arrays, and `{ className: boolean }` maps.
 */
export type ClassValue =
  | string
  | number
  | null
  | undefined
  | false
  | Record<string, any>
  | ClassValue[]

export function cx(...args: ClassValue[]): string {
  const out: string[] = []

  for (const arg of args) {
    if (!arg) continue

    if (typeof arg === 'string' || typeof arg === 'number') {
      out.push(String(arg))
    } else if (Array.isArray(arg)) {
      const value = cx(...arg)
      if (value) out.push(value)
    } else if (typeof arg === 'object') {
      for (const key in arg) {
        if (arg[key]) out.push(key)
      }
    }
  }

  return out.join(' ')
}
