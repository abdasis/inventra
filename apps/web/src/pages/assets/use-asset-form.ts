import { useCallback, useEffect, useState } from 'react'

import { api, ApiError } from '@/lib/api'
import type { ApiEnvelope } from '@/types/api'
import type { Asset } from '@/types/domain'
import {
    assetFormValues,
    EMPTY_ASSET_FORM,
    toAssetPayload,
    validateAssetForm,
    type AssetFormMode,
    type AssetFormValues,
} from '@/pages/assets/types'

type UseAssetFormArgs = {
    mode: AssetFormMode
    asset?: Asset | null
    onSuccess?: (asset: Asset) => void
}

function focusFirstField(fields: string[]) {
    window.requestAnimationFrame(() => {
        for (const field of fields) {
            const element = document.getElementById(`asset-${field}`)
            if (!(element instanceof HTMLElement)) continue

            element.focus()
            element.scrollIntoView({ block: 'center' })
            return
        }
    })
}

export function useAssetForm({ mode, asset, onSuccess }: UseAssetFormArgs) {
    const [values, setValues] = useState<AssetFormValues>(() =>
        asset ? assetFormValues(asset) : EMPTY_ASSET_FORM
    )
    const [errors, setErrors] = useState<Record<string, string>>({})
    const [formError, setFormError] = useState<string | null>(null)
    const [successMessage, setSuccessMessage] = useState<string | null>(null)
    const [isSubmitting, setIsSubmitting] = useState(false)

    const assetId = asset?.id

    useEffect(() => {
        setValues(asset ? assetFormValues(asset) : EMPTY_ASSET_FORM)
        setErrors({})
        setFormError(null)
        setSuccessMessage(null)
        setIsSubmitting(false)
        // Reset hanya saat aset yang diedit berganti, bukan tiap render.
    }, [assetId])

    const updateValues = useCallback((patch: Partial<AssetFormValues>) => {
        setValues((previous) => ({ ...previous, ...patch }))
        setFormError(null)
        setErrors((previous) => {
            const next = { ...previous }

            for (const key of Object.keys(patch)) {
                delete next[key]
            }

            return next
        })
    }, [])

    const submit = useCallback(async () => {
        if (isSubmitting) return

        const nextErrors = validateAssetForm(values, mode)
        if (Object.keys(nextErrors).length > 0) {
            setErrors(nextErrors)
            setFormError('Periksa kembali isian yang ditandai.')
            focusFirstField(Object.keys(nextErrors))
            return
        }

        setIsSubmitting(true)
        setFormError(null)
        setErrors({})

        try {
            if (mode === 'create') {
                const response = await api.post<ApiEnvelope<Asset[]>>(
                    '/assets',
                    toAssetPayload(values, 'create')
                )
                const created = response.data[0]

                if (!created) {
                    setFormError('Aset tersimpan tetapi data balasan kosong. Muat ulang halaman.')
                    return
                }

                setSuccessMessage(
                    response.data.length > 1
                        ? `${response.data.length} aset berhasil didaftarkan.`
                        : `Aset ${created.asset_code} berhasil didaftarkan.`
                )
                onSuccess?.(created)
                return
            }

            if (!asset) {
                setFormError('Data aset tidak tersedia. Muat ulang halaman lalu coba lagi.')
                return
            }

            const response = await api.put<ApiEnvelope<Asset>>(
                `/assets/${asset.id}`,
                toAssetPayload(values, 'edit')
            )
            setSuccessMessage(`Perubahan aset ${response.data.asset_code} berhasil disimpan.`)
            onSuccess?.(response.data)
        } catch (caught: unknown) {
            if (caught instanceof ApiError) {
                setErrors(caught.fields ?? {})
                setFormError(caught.message)
                focusFirstField(Object.keys(caught.fields ?? {}))
            } else {
                setFormError('Gagal menyimpan aset. Coba lagi ya.')
            }
        } finally {
            setIsSubmitting(false)
        }
    }, [asset, isSubmitting, mode, onSuccess, values])

    return {
        values,
        errors,
        formError,
        successMessage,
        isSubmitting,
        updateValues,
        submit,
    }
}
