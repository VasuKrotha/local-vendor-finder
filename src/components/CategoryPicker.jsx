import { CATEGORIES } from '../config/categories.js'

export default function CategoryPicker({ value, onChange }) {
  return (
    <div className="category-picker">
      <span className="field-label" id="category-label">Vendor type</span>
      <div className="chips" role="radiogroup" aria-labelledby="category-label">
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            role="radio"
            aria-checked={value === c.id}
            className={`chip ${value === c.id ? 'selected' : ''}`}
            onClick={() => onChange(c.id)}
          >
            <span aria-hidden="true">{c.icon}</span> {c.label}
          </button>
        ))}
      </div>
    </div>
  )
}
