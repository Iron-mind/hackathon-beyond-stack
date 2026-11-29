import { cpSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const output = join(root, 'dist')
const landingDist = join(root, 'apps/landing/dist')
const webDist = join(root, 'apps/web/dist')

for (const dir of [landingDist, webDist]) {
  if (!existsSync(dir)) {
    console.error(`No existe ${dir}. Ejecuta "npm run build:deploy" completo.`)
    process.exit(1)
  }
}

rmSync(output, { recursive: true, force: true })
mkdirSync(join(output, 'home'), { recursive: true })

for (const entry of readdirSync(landingDist)) {
  cpSync(join(landingDist, entry), join(output, entry), { recursive: true })
}

for (const entry of readdirSync(webDist)) {
  cpSync(join(webDist, entry), join(output, 'home', entry), { recursive: true })
}

console.log('Deploy listo en dist/: landing en / y plataforma en /home/')
