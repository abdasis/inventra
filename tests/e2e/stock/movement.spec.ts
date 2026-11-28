/// <reference types="cypress" />

export {}

function authHeaders(token: string) {
    return { Authorization: `Bearer ${token}` }
}

function chooseOption(triggerTestId: string, optionText: string) {
    cy.get(`[data-testid="${triggerTestId}"]`).click()
    cy.get('[role="option"]').contains(optionText).click()
}

type ItemRow = { id: number; name: string }

type BalanceRow = { item_id: number; quantity: number | string }

describe('Stok — pergerakan barang habis pakai', () => {
    let token = ''
    let itemId = 0

    const ITEM_NAME = 'Kertas A4 HVS 80gsm'

    function currentBalance(): Cypress.Chainable<number> {
        return cy
            .request<{ data: BalanceRow[] }>({
                url: '/api/v1/stock',
                headers: authHeaders(token),
            })
            .then((response) => {
                const balance = response.body.data.find(
                    (row) => row.item_id === itemId
                )

                if (!balance) throw new Error('Saldo stok barang seed tidak ditemukan.')

                return Number(balance.quantity)
            })
    }

    beforeEach(() => {
        cy.apiLogin('admin').then((login) => {
            token = login.token

            return cy.request<{ data: ItemRow[] }>({
                url: '/api/v1/items',
                headers: authHeaders(token),
            })
        }).then((response) => {
            const item = response.body.data.find((row) => row.name === ITEM_NAME)

            if (!item) throw new Error('Barang habis pakai seed tidak ditemukan.')
            itemId = item.id
        })
    })

    it('mencatat stok masuk → saldo bertambah', () => {
        let before = 0

        currentBalance().then((balance) => {
            before = balance
        })

        cy.login('admin')
        cy.visit('/stock')
        cy.get(`[data-testid="stock-movement-${itemId}"]`).click()
        cy.get('[data-testid="movement-dialog"]').should('be.visible')
        cy.get('[data-testid="movement-quantity"]').type('5')

        cy.intercept('POST', '**/api/v1/stock/movements').as('recordMovement')
        cy.get('[data-testid="movement-submit"]').click()

        cy.wait('@recordMovement').its('response.statusCode').should('eq', 201)
        cy.get('[data-testid="stock-flash"]').should(
            'contain.text',
            'Stok masuk berhasil dicatat.'
        )

        cy.then(() => currentBalance()).then((after) => {
            expect(after).to.eq(before + 5)
        })
    })

    it('stok keluar melebihi saldo → pesan stok tidak mencukupi tampil', () => {
        cy.login('admin')
        cy.visit('/stock')
        cy.get(`[data-testid="stock-movement-${itemId}"]`).click()
        cy.get('[data-testid="movement-dialog"]').should('be.visible')

        chooseOption('movement-type', 'Stok keluar')
        cy.get('[data-testid="movement-quantity"]').type('999999')
        cy.get('[data-testid="movement-submit"]').click()

        cy.get('[data-testid="movement-confirm"]').should('be.visible')

        cy.intercept('POST', '**/api/v1/stock/movements').as('recordOut')
        cy.get('[data-testid="movement-confirm"]').click()

        cy.wait('@recordOut').its('response.statusCode').should('eq', 422)
        cy.get('[data-testid="movement-form-error"]').should(
            'contain.text',
            'Stok tidak mencukupi'
        )
        cy.get('[data-testid="movement-dialog"]').should('be.visible')
    })
})
