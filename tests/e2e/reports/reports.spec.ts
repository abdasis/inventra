/// <reference types="cypress" />

export {}

describe('Laporan — ringkasan dan ekspor', () => {
    beforeEach(() => {
        cy.login('admin')
    })

    it('halaman laporan menampilkan metrik dan tabel kategori', () => {
        cy.visit('/reports')

        cy.contains('h1', 'Laporan Inventaris').should('be.visible')
        cy.get('[data-testid="report-metric-total-assets"]').should('be.visible')
        cy.get('[data-testid="report-metric-valuation"]').should('be.visible')
        cy.contains('th', 'Kategori').should('be.visible')
        cy.contains('th', 'Jumlah aset').should('be.visible')
    })

    it('klik ekspor aset → request CSV terkirim dengan respons 200', () => {
        cy.intercept('GET', '**/api/v1/reports/assets.csv*').as('assetsCsv')
        cy.visit('/reports')

        cy.get('[data-testid="report-metric-total-assets"]').should('be.visible')
        cy.get('[data-testid="report-export-assets"]').click()

        cy.wait('@assetsCsv').then(({ request, response }) => {
            expect(request.method).to.eq('GET')
            expect(response?.statusCode).to.eq(200)

            const authHeader =
                request.headers.authorization ?? request.headers.Authorization
            expect(authHeader).to.match(/^Bearer /)
        })
    })

    it('halaman cetak menampilkan tombol cetak → window.print terpanggil', () => {
        cy.visit('/reports/print', {
            onBeforeLoad(win) {
                cy.stub(win, 'print').as('print')
            },
        })

        cy.get('[data-testid="report-print-metric-total-assets"]').should(
            'be.visible'
        )
        cy.get('[data-testid="report-print-button"]').should('be.enabled').click()

        cy.get('@print').should('have.been.called')
    })
})
