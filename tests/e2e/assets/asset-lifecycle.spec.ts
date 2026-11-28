/// <reference types="cypress" />

export {}

function authHeaders(token: string) {
    return { Authorization: `Bearer ${token}` }
}

function chooseOption(triggerTestId: string, optionText: string) {
    cy.get(`[data-testid="${triggerTestId}"]`).click()
    cy.get('[role="option"]').contains(optionText).click()
}

type NamedRow = { id: number; name: string }

type CreatedAsset = { id: number; asset_code: string; name: string }

describe('Aset — siklus serah terima dan pengembalian', () => {
    let token = ''
    let assetId = 0
    let categoryId = 0
    let locationId = 0

    beforeEach(() => {
        cy.apiLogin('admin').then((login) => {
            token = login.token

            return cy.request({
                url: '/api/v1/categories',
                headers: authHeaders(token),
            })
        })
            .then((categories) => {
                const rows = (categories.body as { data: NamedRow[] }).data
                const category = rows.find((row) => row.name === 'IT & Elektronik')

                if (!category) throw new Error('Kategori seed tidak ditemukan.')
                categoryId = category.id

                return cy.request({
                    url: '/api/v1/locations',
                    headers: authHeaders(token),
                })
            })
            .then((locations) => {
                const rows = (locations.body as { data: NamedRow[] }).data
                const location = rows.find(
                    (row) => row.name === 'Gudang Logistik Pusat'
                )

                if (!location) throw new Error('Lokasi seed tidak ditemukan.')
                locationId = location.id

                return cy.request({
                    method: 'POST',
                    url: '/api/v1/assets',
                    headers: authHeaders(token),
                    body: {
                        name: `Aset Siklus E2E ${Date.now()}`,
                        category_id: categoryId,
                        location_id: locationId,
                        purchase_cost: 1500000,
                        quantity: 1,
                    },
                })
            })
            .then((response) => {
                expect(response.status).to.eq(201)

                const rows = (response.body as { data: CreatedAsset[] }).data
                const asset = rows[0]

                if (!asset) throw new Error('Aset hasil seed tidak ditemukan.')
                assetId = asset.id
            })
    })

    it('serah terima aset → tombol pengembalian tampil', () => {
        cy.login('admin')
        cy.visit(`/assets/${assetId}`)

        cy.get('[data-testid="asset-checkout-open"]').click()
        cy.get('[data-testid="asset-checkout-dialog"]').should('be.visible')
        cy.get('[data-testid="asset-checkout-recipient-input"]').type('Budi Santoso')
        chooseOption('asset-checkout-target-location-input', 'Gudang Logistik Pusat')

        cy.intercept('POST', `**/api/v1/assets/${assetId}/checkout`).as('checkout')
        cy.get('[data-testid="asset-checkout-submit"]').click()

        cy.wait('@checkout').its('response.statusCode').should('eq', 200)
        cy.get('[data-testid="asset-checkin-open"]').should('be.visible')
    })

    it('pengembalian aset → tombol serah terima tampil lagi', () => {
        cy.request({
            method: 'POST',
            url: `/api/v1/assets/${assetId}/checkout`,
            headers: authHeaders(token),
            body: {
                recipient_name: 'Budi Santoso',
                target_location_id: locationId,
            },
        })
            .its('status')
            .should('eq', 200)

        cy.login('admin')
        cy.visit(`/assets/${assetId}`)

        cy.get('[data-testid="asset-checkin-open"]').click()
        cy.get('[data-testid="asset-checkin-dialog"]').should('be.visible')
        chooseOption('asset-checkin-return-location-input', 'Gudang Logistik Pusat')

        cy.intercept('POST', `**/api/v1/assets/${assetId}/checkin`).as('checkin')
        cy.get('[data-testid="asset-checkin-submit"]').click()

        cy.wait('@checkin').its('response.statusCode').should('eq', 200)
        cy.get('[data-testid="asset-checkout-open"]').should('be.visible')
    })
})
