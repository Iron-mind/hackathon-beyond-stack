export const env = {
  apiUrl: import.meta.env.VITE_API_URL?.trim() || 'http://localhost:3000',
  isDevelopment: import.meta.env.DEV,
} as const
