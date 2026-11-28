/// <reference types="cypress" />

export {}

type Credentials = { email: string; password: string }

function adminCredentials(): Credentials {
    const users = Cypress.expose('users') as Record<string, Partial<Credentials>>
    const admin = users.admin

    if (!admin?.email || !admin.password) {
        throw new Error(
            'Kredensial admin E2E belum diset. Isi E2E_EMAIL dan E2E_PASSWORD.'
        )
    }

    return { email: admin.email, password: admin.password }
}

function authHeaders(token: string) {
    return { Authorization: `Bearer ${token}` }
}

describe('Auth — login', () => {
    beforeEach(() => {
        cy.visit('/login')
    })

    it('submit form kosong → pesan email dan kata sandi wajib tampil', () => {
        cy.get('[data-testid="login-submit"]').click()

        cy.contains('[role="alert"]', 'Email wajib diisi.').should('be.visible')
        cy.contains('[role="alert"]', 'Kata sandi wajib diisi.').should('be.visible')
        cy.location('pathname').should('eq', '/login')
    })

    it('kata sandi salah → login-error tampil dan tetap di /login', () => {
        const suffix = Date.now()
        const email = `staf-login-${suffix}@kantor.id`

        // Akun khusus uji dibuat agar percobaan gagal tidak mengunci akun seed.
        cy.apiLogin('admin').then(({ token }) => {
            cy.request({
                method: 'POST',
                url: '/api/v1/users',
                headers: authHeaders(token),
                body: {
                    name: `Staf Login ${suffix}`,
                    email,
                    password: 'Sandi#12345',
                    password_confirmation: 'Sandi#12345',
                    role: 'staff',
                    is_active: true,
                },
            })
                .its('status')
                .should('eq', 201)

            cy.visit('/login')
            cy.get('[data-testid="login-email"]').type(email)
            cy.get('[data-testid="login-password"]').type('Kata-sandi-salah-123')
            cy.get('[data-testid="login-submit"]').click()

            cy.get('[data-testid="login-error"]').should('be.visible')
            cy.location('pathname').should('eq', '/login')
        })
    })

    it('kredensial benar → masuk dasbor', () => {
        const admin = adminCredentials()

        cy.get('[data-testid="login-email"]').type(admin.email)
        cy.get('[data-testid="login-password"]').type(admin.password)
        cy.get('[data-testid="login-submit"]').click()

        cy.location('pathname').should('eq', '/')
        cy.contains('h1', 'Dasbor').should('be.visible')
        cy.get('button[aria-label="Cari cepat halaman atau aksi"]').should('be.visible')
    })

    it('buka /users tanpa token → dialihkan ke /login', () => {
        cy.visit('/users')

        cy.location('pathname').should('eq', '/login')
        cy.contains('h1', 'Masuk ke Inventra').should('be.visible')
    })

    it('logout lewat pencarian cepat → kembali ke /login tanpa token', () => {
        cy.login('admin')
        cy.visit('/')

        cy.get('button[aria-label="Cari cepat halaman atau aksi"]').click()
        cy.get('[role="dialog"]').contains('button', 'Keluar').click()

        cy.location('pathname').should('eq', '/login')
        cy.window().then((win) => {
            expect(win.localStorage.getItem('inventra_token')).to.eq(null)
        })
    })
})
