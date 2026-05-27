import { getChallengeQuestionRequest, submitChallengeAnswerRequest } from '@apis/challenge.api'
import { useCallback, useEffect, useRef, useState } from 'react'

// ============================================================
// SHA-256 Proof-of-Work (Browser Web Crypto API)
//
// 后端验证逻辑: SHA-256("{ticket}:{answer}").slice(0, difficulty) === required
// 前端需要保持一致的拼接和哈希方式
// ============================================================

const textEncoder = new TextEncoder()

const hashToHex = (hash: ArrayBuffer): string => {
    return Array.from(new Uint8Array(hash))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('')
}

const computePoW = async (ticket: string, difficulty: number, abortSignal: AbortSignal): Promise<number> => {
    const prefix = '0'.repeat(difficulty)
    let nonce = 0
    while (!abortSignal.aborted) {
        const challengeText = `${ticket}:${nonce}`
        const hashBuffer = await crypto.subtle.digest('SHA-256', textEncoder.encode(challengeText))
        const hexHash = hashToHex(hashBuffer)
        if (hexHash.startsWith(prefix)) {
            return nonce
        }
        nonce++
    }
    throw new DOMException('Aborted', 'AbortError')
}

// ============================================================
// Hook: useChallengeRequirement
// Fetches the PoW challenge requirement on mount
// ============================================================

type ChallengeRequirementStage = 'idle' | 'loading' | 'success' | 'error'

export const useChallengeRequirement = () => {
    const [stage, setStage] = useState<ChallengeRequirementStage>('idle')
    const [required, setRequired] = useState(false)
    const [ticket, setTicket] = useState<string | null>(null)
    const [difficulty, setDifficulty] = useState<number | null>(null)
    const [expiresAt, setExpiresAt] = useState<number | null>(null)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        const fetchRequirement = async () => {
            setStage('loading')
            setError(null)
            try {
                const res = await getChallengeQuestionRequest()
                if (!res.success || !res.data) {
                    setStage('error')
                    setError(res.message || '获取挑战失败，请稍后重试')
                    return
                }
                setStage('success')
                if (res.data.required) {
                    setRequired(true)
                    setTicket(res.data.requirement.challenge_ticket)
                    setDifficulty(res.data.requirement.difficulty)
                    setExpiresAt(res.data.requirement.expires_at)
                } else {
                    setRequired(false)
                    setTicket(null)
                    setDifficulty(null)
                    setExpiresAt(null)
                }
            } catch (err) {
                setStage('error')
                setError('请求发生错误，请稍后再试')
                console.error('Challenge requirement error:', err)
            }
        }
        fetchRequirement()
    }, [])

    return { stage, required, ticket, difficulty, expiresAt, error }
}

// ============================================================
// Hook: useChallengePoW
// Computes PoW and submits answer when started
// ============================================================

type ChallengePoWStage = 'idle' | 'computing' | 'submitting' | 'success' | 'error'

export const useChallengePoW = () => {
    const [stage, setStage] = useState<ChallengePoWStage>('idle')
    const [verified, setVerified] = useState(false)
    const [expiredAt, setExpiredAt] = useState<number | null>(null)
    const [error, setError] = useState<string | null>(null)
    const controllerRef = useRef<AbortController | null>(null)

    const abort = useCallback(() => {
        if (controllerRef.current) {
            controllerRef.current.abort()
            controllerRef.current = null
        }
    }, [])

    const start = useCallback(
        (ticket: string, difficulty: number) => {
            abort()
            const controller = new AbortController()
            controllerRef.current = controller
            setStage('computing')
            setError(null)
            setVerified(false)
            setExpiredAt(null)

            const computeAndSubmit = async () => {
                try {
                    const answer = await computePoW(ticket, difficulty, controller.signal)
                    if (controller.signal.aborted) return

                    setStage('submitting')
                    const res = await submitChallengeAnswerRequest({ answer })
                    if (controller.signal.aborted) return

                    if (!res.success || !res.data) {
                        setStage('error')
                        setError(res.message || '提交挑战答案失败，请重试')
                        return
                    }
                    setVerified(true)
                    setExpiredAt(res.data.expired_at)
                    setStage('success')
                } catch (err) {
                    if (controller.signal.aborted) return
                    setStage('error')
                    setError('计算发生错误，请稍后再试')
                    console.error('Challenge PoW error:', err)
                }
            }

            computeAndSubmit()
        },
        [abort]
    )

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (controllerRef.current) {
                controllerRef.current.abort()
            }
        }
    }, [])

    return { stage, verified, expiredAt, error, start, abort }
}
