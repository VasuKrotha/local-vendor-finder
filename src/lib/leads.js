import { useCallback, useEffect, useState } from 'react'
import { LEAD_SCORE_WEIGHTS as W } from '../config/categories.js'

const STORAGE_KEY = 'lvf.savedLeads.v1'

export function leadScore(v) {
  let s = 0
  if (v.phone) s += W.hasPhone
  if (v.email) s += W.hasEmail
  if (!v.website) s += W.noWebsite
  if (!v.instagram && !v.facebook) s += W.noSocial
  if (!v.openingHours) s += W.noOpeningHours
  if (!v.brand) s += W.independent
  return Math.min(100, s)
}

function load() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}
  } catch {
    return {}
  }
}

// Saved leads live in the browser's localStorage: free, private, no backend.
// Export to CSV to move them into a spreadsheet or CRM.
export function useSavedLeads() {
  const [leads, setLeads] = useState(load)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(leads))
  }, [leads])

  const save = useCallback((vendors, searchLabel) => {
    setLeads((prev) => {
      const next = { ...prev }
      const now = new Date().toISOString()
      for (const v of [].concat(vendors)) {
        if (!next[v.id]) next[v.id] = { ...v, status: 'New', notes: '', savedAt: now, searchArea: searchLabel || '' }
      }
      return next
    })
  }, [])

  const update = useCallback((id, patch) => {
    setLeads((prev) => (prev[id] ? { ...prev, [id]: { ...prev[id], ...patch, updatedAt: new Date().toISOString() } } : prev))
  }, [])

  const remove = useCallback((id) => {
    setLeads((prev) => {
      const next = { ...prev }
      delete next[id]
      return next
    })
  }, [])

  const clear = useCallback(() => setLeads({}), [])

  return { leads, save, update, remove, clear }
}
