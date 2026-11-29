import { createDefaultState } from '../data.js'

const STORAGE_KEY = 'irovak-landing-v1'

function loadState() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? {}
    return Object.assign(createDefaultState(), stored)
  } catch {
    return createDefaultState()
  }
}

export const state = loadState()

export function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    /* almacenamiento no disponible (modo privado o cuota llena) */
  }
}
