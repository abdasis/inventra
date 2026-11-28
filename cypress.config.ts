import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

import { defineConfig } from 'cypress'

type Credentials = { email: string | undefined; password: string | undefined }

// Kredensial hanya dari environment; tidak ada akun default di source.
const users: Record<string, Credentials> = {
    admin: { email: process.env.E2E_EMAIL, password: process.env.E2E_PASSWORD },
    staff: { email: process.env.E2E_STAFF_EMAIL, password: process.env.E2E_PASSWORD },
}

export default defineConfig({
    expose: { users },
    e2e: {
        baseUrl: process.env.E2E_BASE_URL ?? 'http://localhost:5181',
        specPattern: 'tests/e2e/**/*.spec.ts',
        supportFile: 'tests/e2e/support/e2e.ts',
        fixturesFolder: false,
        screenshotOnRunFailure: true,
        video: false,
        // Test harus stabil: kalau flaky, perbaiki penyebabnya.
        retries: { runMode: 0, openMode: 0 },
        setupNodeEvents(on) {
            on('task', {
                e2eFailure(payload: Record<string, unknown>) {
                    const line = `[E2E-FAILURE]\n${JSON.stringify(payload, null, 2)}\n[/E2E-FAILURE]`
                    console.error(line)

                    const dir = join(process.cwd(), 'cypress', 'failures')
                    mkdirSync(dir, { recursive: true })
                    const name = String(payload.spec ?? 'unknown').replace(/[^a-z0-9-]+/gi, '-')
                    writeFileSync(join(dir, `${name}.json`), JSON.stringify(payload, null, 2))

                    return null
                },
            })
        },
    },
})
