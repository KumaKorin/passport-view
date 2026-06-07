import { verifierRequest } from '@apis/verifier.api'
import { insertStorage } from '@hooks/useStorage'
import type { VerifierResponse } from '@schema/api/verifier/response.schema'
import type { VerifierQuery } from '@schema/verifier.schema'
import { useEffect, useState } from 'react'

type VerifierStage = 'idle' | 'loading' | 'success' | 'error'

const useVerifierAPI = ({ data, hash }: VerifierQuery) => {
    const [stage, setStage] = useState<VerifierStage>('idle')
    const [resdata, setResData] = useState<VerifierResponse | null>(null)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        const processVerifierRequest = async () => {
            setStage('loading')
            setResData(null)
            setError(null)
            try {
                await new Promise((resolve) => setTimeout(resolve, 1000)) // 等待1秒，模拟加载状态
                const res = await verifierRequest({ data, hash })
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
        processVerifierRequest()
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
