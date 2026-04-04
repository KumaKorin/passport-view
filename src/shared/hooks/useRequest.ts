import { type RequestOptions, type RequestResult, requestUtil } from '@utils/request'
import { useEffect, useState } from 'react'

type Stage = 'idle' | 'fetching' | 'success' | 'error'

interface UseRequestResult<T> extends RequestResult<T> {
    stage: Stage
}

export const useRequest = <T>(path: string, options?: RequestOptions): UseRequestResult<T> => {
    const [stage, setStage] = useState<Stage>('idle')
    const [result, setResult] = useState<RequestResult<T>>({ success: false, status: 0 })

    useEffect(() => {
        setStage('fetching')
        requestUtil<T>(path, options)
            .then((res) => {
                setResult(res)
                setStage(res.success ? 'success' : 'error')
            })
            .catch(() => {
                setResult({ success: false, status: 500, message: '请求发生错误' })
                setStage('error')
            })
    }, [path])

    return { stage, ...result }
}
