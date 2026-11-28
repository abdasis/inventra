/// <reference types="cypress" />

export {}

function authHeaders(token: string) {
    return { Authorization: `Bearer ${token}` }
}

type CreatedUser = { id: number; email: string }

describe('Pengguna — kelola akun', () => {
    beforeEach(() => {
        cy.login('admin')
    })

    it('menambah pengguna staf lewat form → baris pengguna muncul', () => {
        const suffix = Date.now()
        const name = `Pengguna E2E ${suffix}`
        const email = `pengguna-${suffix}@kantor.id`

        cy.intercept('POST', '**/api/v1/users').as('createUser')
        cy.visit('/users/new')
        cy.get('[data-testid="user-name"]').type(name)
        cy.get('[data-testid="user-email"]').type(email)
        cy.get('[data-testid="user-password"]').type('Sandi#12345')
        cy.get('[data-testid="user-password-confirmation"]').type('Sandi#12345')
        cy.get('[data-testid="user-form-submit"]').click()

        cy.wait('@createUser').then(({ response }) => {
            expect(response?.statusCode).to.eq(201)

            const payload = response?.body as { data: CreatedUser } | undefined
            const user = payload?.data

            if (!user) throw new Error('Respons pengguna kosong.')

            cy.location('pathname').should('eq', '/users')
            cy.get('input[aria-label="Cari pengguna"]').type(name)
            cy.get(`[data-testid="user-row-${user.id}"]`)
                .should('be.visible')
                .and('contain.text', email)
                .and('contain.text', 'Staf')
        })
    })

    it('konfirmasi kata sandi berbeda → pesan tidak cocok tampil', () => {
        const suffix = Date.now()

        cy.visit('/users/new')
        cy.get('[data-testid="user-name"]').type(`Pengguna Beda ${suffix}`)
        cy.get('[data-testid="user-email"]').type(`beda-${suffix}@kantor.id`)
        cy.get('[data-testid="user-password"]').type('Sandi#12345')
        cy.get('[data-testid="user-password-confirmation"]').type('Sandi#54321')
        cy.get('[data-testid="user-form-submit"]').click()

        cy.contains('[role="alert"]', 'Konfirmasi kata sandi tidak cocok.').should('be.visible')
        cy.location('pathname').should('eq', '/users/new')
    })

    it('aksi pada baris akun sendiri → tombol nonaktifkan dan hapus disabled', () => {
        cy.apiLogin('admin').then(({ token, user }) => {
            cy.visit('/users', {
                onBeforeLoad(win) {
                    win.localStorage.setItem('inventra_token', token)
                },
            })

            cy.get('input[aria-label="Cari pengguna"]').type(user.email)
            cy.get(`[data-testid="user-self-badge-${user.id}"]`).should('be.visible')
            cy.get(`[data-testid="user-toggle-${user.id}"]`).should('be.disabled')
            cy.get(`[data-testid="user-delete-${user.id}"]`).should('be.disabled')
        })
    })
})
