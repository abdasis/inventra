/// <reference types="cypress" />

export {}

function chooseOption(triggerTestId: string, optionText: string) {
    cy.get(`[data-testid="${triggerTestId}"]`).click()
    cy.get('[role="option"]').contains(optionText).click()
}

type CreatedPurchase = { id: number; purchase_number: string }

describe('Pengadaan — tambah pembelian', () => {
    beforeEach(() => {
        cy.login('admin')
    })

    it('mengisi pembelian satu baris → detail tampil dengan total dan status draft', () => {
        cy.visit('/purchases/new')
        cy.get('[data-testid="purchase-form"]').should('be.visible')

        chooseOption('purchase-supplier-input', 'PT Sumber Komputer Nusantara')
        chooseOption('purchase-item-0', 'Kertas A4 HVS 80gsm')
        cy.get('[data-testid="purchase-quantity-0"]')
            .click()
            .type('{selectall}5')
            .should('have.value', '5')
        cy.get('[data-testid="purchase-price-0"]').type('65000')

        cy.get('[data-testid="purchase-total"]').should('contain.text', '325.000')

        cy.intercept('POST', '**/api/v1/purchases').as('createPurchase')
        cy.get('[data-testid="purchase-submit"]').click()

        cy.wait('@createPurchase').then(({ response }) => {
            expect(response?.statusCode).to.eq(201)

            const payload = response?.body as
                | { data: CreatedPurchase }
                | undefined
            const purchase = payload?.data

            if (!purchase) throw new Error('Respons pembelian kosong.')

            cy.location('pathname').should('eq', `/purchases/${purchase.id}`)
            cy.get('[data-testid="purchase-items"]')
                .should('be.visible')
                .and('contain.text', 'Kertas A4 HVS 80gsm')
            cy.get('[data-testid="purchase-status-draft"]')
                .should('be.visible')
                .and('contain.text', 'Draf')
            cy.contains('325.000').should('be.visible')
        })
    })
})
