/// <reference types="cypress" />

export {}

function chooseOption(triggerTestId: string, optionText: string) {
    cy.get(`[data-testid="${triggerTestId}"]`).click()
    cy.get('[role="option"]').contains(optionText).click()
}

describe('Aset — tambah', () => {
    beforeEach(() => {
        cy.login('admin')
    })

    it('submit form kosong → error validasi klien tampil', () => {
        cy.visit('/assets/new')
        cy.get('[data-testid="asset-submit"]').click()

        cy.contains('[role="alert"]', 'Nama aset wajib diisi.').should('be.visible')
        cy.contains('[role="alert"]', 'Pilih kategori aset.').should('be.visible')
        cy.contains('[role="alert"]', 'Pilih lokasi penyimpanan aset.').should(
            'be.visible'
        )
        cy.get('[data-testid="asset-form-error"]').should(
            'contain.text',
            'Periksa kembali isian yang ditandai.'
        )
        cy.location('pathname').should('eq', '/assets/new')
    })

    it('mengisi aset valid → diarahkan ke detail aset dengan nama tampil', () => {
        const name = `Laptop E2E ${Date.now()}`

        cy.visit('/assets/new')
        cy.get('[data-testid="asset-name-input"]').type(name)
        chooseOption('asset-category-input', 'IT & Elektronik')
        chooseOption('asset-location-input', 'Gudang Logistik Pusat')
        cy.get('[data-testid="asset-purchase-cost-input"]').type('1500000')

        cy.intercept('POST', '**/api/v1/assets').as('createAsset')
        cy.get('[data-testid="asset-submit"]').click()

        cy.wait('@createAsset').then(({ response }) => {
            expect(response?.statusCode).to.eq(201)

            const payload = response?.body as
                | { data: Array<{ id: number }> }
                | undefined
            const created = payload?.data[0]

            if (!created) throw new Error('Respons pendaftaran aset kosong.')

            cy.location('pathname').should('eq', `/assets/${created.id}`)
            cy.contains('h1', name).should('be.visible')
        })
    })
})
