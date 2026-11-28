/// <reference types="cypress" />

export {}

function authHeaders(token: string) {
    return { Authorization: `Bearer ${token}` }
}

type CreatedCategory = { id: number; code: string; name: string }

describe('Master data — kategori', () => {
    beforeEach(() => {
        cy.login('admin')
    })

    it('menambah kategori lewat modal → baris kategori muncul', () => {
        const suffix = Date.now()
        const code = `E2E-${suffix}`
        const name = `Kategori E2E ${suffix}`

        cy.intercept('POST', '**/api/v1/categories').as('createCategory')
        cy.visit('/master/categories')

        cy.get('[data-testid="category-add"]').click()
        cy.get('[data-testid="category-modal"]').should('be.visible')
        cy.get('[data-testid="category-code-input"]').type(code)
        cy.get('[data-testid="category-name-input"]').type(name)
        cy.get('[data-testid="category-submit"]').click()

        cy.wait('@createCategory').then(({ response }) => {
            expect(response?.statusCode).to.eq(201)

            const payload = response?.body as
                | { data: CreatedCategory }
                | undefined
            const category = payload?.data

            if (!category) throw new Error('Respons kategori kosong.')

            cy.get('[data-testid="category-modal"]').should('not.exist')
            cy.get('input[aria-label="Cari kategori"]').type(code)
            cy.get(`[data-testid="category-row-${category.id}"]`)
                .should('be.visible')
                .and('contain.text', name)
        })
    })

    it('memakai kode kategori duplikat → pesan error server tampil', () => {
        const suffix = Date.now()
        const code = `DUP-${suffix}`

        cy.apiLogin('admin').then(({ token }) => {
            cy.request({
                method: 'POST',
                url: '/api/v1/categories',
                headers: authHeaders(token),
                body: { code, name: `Kategori Awal ${suffix}` },
            })
                .its('status')
                .should('eq', 201)

            cy.visit('/master/categories')
            cy.get('[data-testid="category-add"]').click()
            cy.get('[data-testid="category-code-input"]').type(code)
            cy.get('[data-testid="category-name-input"]').type(
                `Kategori Duplikat ${suffix}`
            )
            cy.get('[data-testid="category-submit"]').click()

            cy.get('[data-testid="category-form-error"]')
                .should('be.visible')
                .and('contain.text', 'Kode kategori sudah dipakai.')
            cy.get('[data-testid="category-modal"]').should('be.visible')
        })
    })
})
