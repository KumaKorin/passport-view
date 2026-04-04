import { insertStorage } from '@hooks/useStorage'
import type { VerifierResponseData } from '@schema/api/verifier/route.schema'
import type { VerifierQuery } from '@schema/verifier.schema'
import { requestUtil } from '@utils/request'
import { useEffect, useState } from 'react'

type VerifierStage = 'idle' | 'loading' | 'success' | 'error'

const useVerifierAPI = ({ data, hash }: VerifierQuery) => {
    const [stage, setStage] = useState<VerifierStage>('idle')
    const [resdata, setResData] = useState<VerifierResponseData | null>(null)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        const verifierRequest = async () => {
            setStage('loading')
            setResData(null)
            setError(null)
            try {
                const res = await requestUtil<VerifierResponseData>('/verifier', {
                    method: 'GET',
                    params: { data, hash }
                })
                if (!res.success || !res.data) {
                    setStage('error')
                    setResData(null)
                    setError(res.message || 'Verification failed. Please try again.')
                    return
                }
                setResData(res.data)
                setStage('success')
            } catch (err) {
                setStage('error')
                setResData(null)
                setError('Verification failed. Please try again.')
                console.error('Verifier error:', err)
            }
        }
        verifierRequest()
    }, [data, hash])

    if (resdata?.next === 'bind_player') {
        const playerBindInfo = {
            playerUUID: resdata.payload!.player_uuid,
            playerName: resdata.payload!.player_name
        }

        insertStorage('playerBindInfo', playerBindInfo, Date.now() + 30 * 60 * 1000) // Expires in 5 minutes
    }
    return { stage, res: resdata, error }
}

export default useVerifierAPI
