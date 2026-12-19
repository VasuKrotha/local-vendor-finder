import { CATEGORIES } from '../config/categories.js'

// Multi-select: pick one or more business types to search at once.
export default function CategoryPicker({ value, onChange }) {
  function toggle(id) {
    if (value.includes(id)) {
      if (value.length > 1) onChange(value.filter((v) => v !== id))
    } else {
      onChange([...value, id])
    }
  }
  return (
    <div className="category-picker">
      <span className="field-label" id="category-label">
        Business types <span className="muted">({value.length} selected)</span>
      </span>
      <div className="chips" role="group" aria-labelledby="category-label">
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            aria-pressed={value.includes(c.id)}
            className={`chip ${value.includes(c.id) ? 'selected' : ''}`}
            onClick={() => toggle(c.id)}
          >
            <span aria-hidden="true">{c.icon}</span> {c.label}
          </button>
        ))}
      </div>
    </div>
  )
}
