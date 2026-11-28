import './auth'

let consoleErrors: string[] = []

beforeEach(() => {
    // Reset state tiap test: setiap spec harus lulus berdiri sendiri.
    consoleErrors = []
    cy.clearLocalStorage()

    cy.on('window:before:load', (win) => {
        const original = win.console.error
        win.console.error = (...args: unknown[]) => {
            consoleErrors.push(args.map((arg) => String(arg)).join(' '))
            original.apply(win.console, args)
        }
    })
})

/**
 * Berhenti di kegagalan pertama. Log dikirim dulu ke Node (cy.task) sebelum
 * Cypress.stop() memotong antrean perintah.
 */
afterEach(function () {
    const test = this.currentTest
    if (test?.state !== 'failed') return

    const error = test.err as Error | undefined

    cy.url().then((url) => {
        return cy
            .task('e2eFailure', {
                spec: Cypress.spec.relative,
                title: test.fullTitle(),
                url,
                error: {
                    name: error?.name ?? 'Error',
                    message: error?.message ?? 'Tanpa pesan error',
                    stack: error?.stack ?? null,
                },
                consoleErrors,
                screenshotDir: `cypress/screenshots/${Cypress.spec.relative}`,
                at: new Date().toISOString(),
            })
            .then(() => {
                Cypress.stop()
            })
    })
})

export {}
