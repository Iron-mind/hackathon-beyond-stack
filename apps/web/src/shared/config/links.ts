export const links = {
  challenge: 'https://hackradar.30x.com/recursos/plata-sin-fronteras',
  landing:
    import.meta.env.VITE_LANDING_URL?.trim() ||
    (import.meta.env.DEV ? 'http://localhost:5174' : '/'),
} as const
