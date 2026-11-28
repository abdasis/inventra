/// <reference types="cypress" />

export {}

function authHeaders(token: string) {
    return { Authorization: `Bearer ${token}` }
}

describe('Auth — kontrol akses', () => {
    it('staf membuka /users → halaman menampilkan "Akses terbatas"', () => {
        const suffix = Date.now()
        const email = `staf-akses-${suffix}@kantor.id`
        const password = 'Staf#12345'

        cy.apiLogin('admin').then(({ token }) => {
            cy.request({
                method: 'POST',
                url: '/api/v1/users',
                headers: authHeaders(token),
                body: {
                    name: `Staf Akses ${suffix}`,
                    email,
                    password,
                    password_confirmation: password,
                    role: 'staff',
                    is_active: true,
                },
            })
                .its('status')
                .should('eq', 201)

            cy.request({
                method: 'POST',
                url: '/api/v1/auth/login',
                body: { email, password },
            }).then((response) => {
                expect(response.status).to.eq(200)

                const data = response.body as { data: { token: string } }

                cy.visit('/users', {
                    onBeforeLoad(win) {
                        win.localStorage.setItem('inventra_token', data.data.token)
                    },
                })

                cy.contains('Akses terbatas').should('be.visible')
                cy.location('pathname').should('eq', '/users')
            })
        })
    })

    it('admin membuka /users → heading "Kelola Pengguna" tampil', () => {
        cy.login('admin')
        cy.visit('/users')

        cy.contains('h1', 'Kelola Pengguna').should('be.visible')
        cy.get('[data-testid="user-add"]').should('be.visible')
    })
})
