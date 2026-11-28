/// <reference types="cypress" />

export {}

function authHeaders(token: string) {
    return { Authorization: `Bearer ${token}` }
}

function todayIsoDate(): string {
    return new Date().toISOString().slice(0, 10)
}

type NamedRow = { id: number; name: string }

type CreatedPurchase = {
    id: number
    details: Array<{ id: number }>
}

describe('Pengadaan — penerimaan barang', () => {
    let token = ''
    let purchaseId = 0
    let detailId = 0

    beforeEach(() => {
        let supplierId = 0
        let itemId = 0

        cy.apiLogin('admin').then((login) => {
            token = login.token

            return cy.request({
                url: '/api/v1/suppliers',
                headers: authHeaders(token),
            })
        })
            .then((suppliers) => {
                const rows = (suppliers.body as { data: NamedRow[] }).data
                const supplier = rows.find(
                    (row) => row.name === 'PT Sumber Komputer Nusantara'
                )

                if (!supplier) throw new Error('Supplier seed tidak ditemukan.')
                supplierId = supplier.id

                return cy.request({
                    url: '/api/v1/items',
                    headers: authHeaders(token),
                })
            })
            .then((items) => {
                const rows = (items.body as { data: NamedRow[] }).data
                const item = rows.find((row) => row.name === 'Kertas A4 HVS 80gsm')

                if (!item) throw new Error('Barang seed tidak ditemukan.')
                itemId = item.id

                return cy.request({
                    method: 'POST',
                    url: '/api/v1/purchases',
                    headers: authHeaders(token),
                    body: {
                        supplier_id: supplierId,
                        purchase_date: todayIsoDate(),
                        details: [
                            {
                                item_id: itemId,
                                quantity_ordered: 5,
                                unit_price: 1000,
                            },
                        ],
                    },
                })
            })
            .then((response) => {
                expect(response.status).to.eq(201)

                const payload = response.body as { data: CreatedPurchase }
                purchaseId = payload.data.id

                const detail = payload.data.details[0]
                if (!detail) throw new Error('Baris pembelian hasil seed kosong.')
                detailId = detail.id
            })
    })

    it('menerima sebagian → status berubah menjadi diterima sebagian', () => {
        cy.login('admin')
        cy.visit(`/purchases/${purchaseId}`)

        cy.get('[data-testid="receive-panel"]').should('be.visible')
        cy.get(`[data-testid="receive-received-${detailId}"]`).clear().type('2')

        cy.intercept(
            'POST',
            `**/api/v1/purchases/${purchaseId}/receive`
        ).as('receivePurchase')
        cy.get('[data-testid="receive-submit"]').click()

        cy.wait('@receivePurchase').its('response.statusCode').should('eq', 200)
        cy.get('[data-testid="purchase-status-partial"]')
            .should('be.visible')
            .and('contain.text', 'Diterima Sebagian')
    })

    it('menerima sisa pesanan → status berubah menjadi diterima', () => {
        cy.request({
            method: 'POST',
            url: `/api/v1/purchases/${purchaseId}/receive`,
            headers: authHeaders(token),
            body: {
                details: [
                    { id: detailId, quantity_received: 2, quantity_rejected: 0 },
                ],
            },
        })
            .its('status')
            .should('eq', 200)

        cy.login('admin')
        cy.visit(`/purchases/${purchaseId}`)

        cy.get(`[data-testid="receive-received-${detailId}"]`)
            .should('be.visible')
            .and('have.value', '3')

        cy.intercept(
            'POST',
            `**/api/v1/purchases/${purchaseId}/receive`
        ).as('receiveRemaining')
        cy.get('[data-testid="receive-submit"]').click()

        cy.wait('@receiveRemaining').its('response.statusCode').should('eq', 200)
        cy.get('[data-testid="purchase-status-received"]')
            .should('be.visible')
            .and('contain.text', 'Diterima')
    })
})
