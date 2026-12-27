export interface SwitchProps {
  checked: boolean
  checkedLabel?: string
  uncheckedLabel?: string
  onChange: (value: boolean) => void
}

export function Switch({
  checked,
  checkedLabel = 'On',
  uncheckedLabel = 'Off',
  onChange,
}: SwitchProps) {
  return (
    <label className="o-switch">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className="o-switch__track">
        <span className="o-switch__thumb" />
      </span>
      <span className="o-switch__label">
        {checked ? checkedLabel : uncheckedLabel}
      </span>
    </label>
  )
}

export default Switch
