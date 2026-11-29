import { defineConfig, loadEnv } from 'vite'

const DEFAULT_APP_URL = 'http://localhost:5173'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const appUrl = env.VITE_APP_URL?.trim() || DEFAULT_APP_URL

  return {
    server: { port: 5174 },
    preview: { port: 4174 },
    plugins: [
      {
        name: 'app-url',
        transformIndexHtml(html) {
          return html.replaceAll('%APP_URL%', appUrl)
        },
      },
    ],
  }
})
