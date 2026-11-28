/// <reference types="cypress" />

export {}

function authHeaders(token: string) {
    return { Authorization: `Bearer ${token}` }
}

function todayIsoDate(): string {
    return new Date().toISOString().slice(0, 10)
}

function chooseOption(triggerTestId: string, optionText: string) {
    cy.get(`[data-testid="${triggerTestId}"]`).click()
    cy.get('[role="option"]').contains(optionText).click()
}

type NamedRow = { id: number; name: string }

type CreatedAsset = { id: number; asset_code: string; name: string }

type CreatedMaintenance = { id: number }

describe('Operasional — pemeliharaan aset', () => {
    let token = ''
    let assetId = 0
    let assetCode = ''
    let assetName = ''

    beforeEach(() => {
        let categoryId = 0
        let locationId = 0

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
                        name: `Aset Servis E2E ${Date.now()}`,
                        category_id: categoryId,
                        location_id: locationId,
                        purchase_cost: 2000000,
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
                assetCode = asset.asset_code
                assetName = asset.name
            })
    })

    it('mencatat pemeliharaan korektif → diarahkan ke daftar dan baris tampil', () => {
        const suffix = Date.now()
        const vendor = `CV Servis E2E ${suffix}`

        cy.login('admin')
        cy.visit('/maintenances/new')

        cy.get('[data-testid="maintenance-asset"]')
            .should('contain.text', 'Pilih aset')
            .click()
        cy.get('[role="option"]').contains(assetCode).click()
        chooseOption('maintenance-type', 'Korektif')
        cy.get('[data-testid="maintenance-cost"]').type('250000')
        cy.get('[data-testid="maintenance-vendor"]').type(vendor)
        cy.get('[data-testid="maintenance-damage"]').type(
            'Modul daya tidak menyala.'
        )

        cy.intercept('POST', '**/api/v1/maintenances').as('createMaintenance')
        cy.get('[data-testid="maintenance-create-submit"]').click()

        cy.wait('@createMaintenance').then(({ response }) => {
            expect(response?.statusCode).to.eq(201)

            const payload = response?.body as
                | { data: CreatedMaintenance }
                | undefined
            const maintenance = payload?.data

            if (!maintenance) throw new Error('Respons pemeliharaan kosong.')

            cy.location('pathname').should('eq', '/maintenances')
            cy.get('input[aria-label="Cari pemeliharaan"]').type(vendor)
            cy.get(`[data-testid="maintenance-row-${maintenance.id}"]`)
                .should('be.visible')
                .and('contain.text', vendor)
                .and('contain.text', assetName)
        })
    })

    it('menyelesaikan pemeliharaan → status berubah menjadi selesai', () => {
        const vendor = `CV Selesai E2E ${Date.now()}`

        cy.request({
            method: 'POST',
            url: '/api/v1/maintenances',
            headers: authHeaders(token),
            body: {
                asset_id: assetId,
                maintenance_type: 'corrective',
                maintenance_date: todayIsoDate(),
                vendor,
                cost: 150000,
            },
        }).then((response) => {
            expect(response.status).to.eq(201)

            const payload = response.body as { data: CreatedMaintenance }
            const maintenanceId = payload.data.id

            cy.login('admin')
            cy.visit('/maintenances')
            cy.get('input[aria-label="Cari pemeliharaan"]').type(vendor)
            cy.get(`[data-testid="maintenance-row-${maintenanceId}"]`).should(
                'be.visible'
            )

            cy.get(`[data-testid="maintenance-complete-${maintenanceId}"]`).click()
            cy.get('[data-testid="maintenance-complete-dialog"]').should(
                'be.visible'
            )
            cy.get('[data-testid="maintenance-complete-result"]').type(
                'Modul daya diganti dan diuji 30 menit.'
            )

            cy.intercept(
                'POST',
                `**/api/v1/maintenances/${maintenanceId}/complete`
            ).as('completeMaintenance')
            cy.get('[data-testid="maintenance-complete-submit"]').click()

            cy.wait('@completeMaintenance')
                .its('response.statusCode')
                .should('eq', 200)
            cy.get(`[data-testid="maintenance-row-${maintenanceId}"]`)
                .find('[data-testid="maintenance-status-completed"]')
                .should('be.visible')
                .and('contain.text', 'Selesai')
        })
    })
})
