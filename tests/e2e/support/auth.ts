/// <reference types="cypress" />

const TOKEN_KEY = 'inventra_token'

export type E2eRole = 'admin' | 'staff'

export type LoginData = {
    token: string
    user: { id: number; name: string; email: string; role: string }
}

type Credentials = { email: string | undefined; password: string | undefined }

function credentialsFor(role: E2eRole): Credentials {
    const users = Cypress.expose('users') as Record<E2eRole, Credentials>
    const credentials = users[role]

    if (!credentials?.email || !credentials.password) {
        throw new Error(
            `Kredensial E2E untuk role "${role}" belum diset. Isi E2E_EMAIL/E2E_PASSWORD (dan E2E_STAFF_EMAIL bila perlu).`
        )
    }

    return credentials
}

/** Login lewat API, bukan lewat form, supaya test lain tidak bergantung pada UI login. */
Cypress.Commands.add('apiLogin', (role: E2eRole = 'admin') => {
    const { email, password } = credentialsFor(role)

    return cy
        .request({
            method: 'POST',
            url: '/api/v1/auth/login',
            body: { email, password },
        })
        .then((response) => {
            expect(response.status, `login ${email}`).to.eq(200)
            return response.body.data as LoginData
        })
})

/** Simpan sesi login (token di localStorage) dan pakai ulang lintas spec. */
Cypress.Commands.add('login', (role: E2eRole = 'admin') => {
    cy.session(
        [role],
        () => {
            cy.apiLogin(role).then(({ token }) => {
                cy.visit('/', {
                    onBeforeLoad(win) {
                        win.localStorage.setItem(TOKEN_KEY, token)
                    },
                })
            })
        }
    )
})

declare global {
    // eslint-disable-next-line @typescript-eslint/no-namespace
    namespace Cypress {
        interface Chainable {
            apiLogin(role?: E2eRole): Chainable<LoginData>
            login(role?: E2eRole): Chainable<void>
        }
    }
}

export {}
