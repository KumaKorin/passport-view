import styled from '@emotion/styled'
import { useToast } from '@ui/Toast.ui'
import { FaCopy } from 'react-icons/fa6'

interface SecretDisplayWidgetProps {
    label: string
    secret: string
}

const SecretDisplayWidget = ({ label, secret }: SecretDisplayWidgetProps) => {
    const { showToast } = useToast()

    return (
        <SecretBox>
            <SecretLabel>{label}</SecretLabel>
            <SecretValue>
                <code>{secret}</code>
                <CopyBtn
                    onClick={() => {
                        navigator.clipboard.writeText(secret)
                        showToast('密钥已复制', { type: 'info' })
                    }}
                    title="复制密钥"
                >
                    <FaCopy />
                </CopyBtn>
            </SecretValue>
        </SecretBox>
    )
}

export default SecretDisplayWidget

// ============================================================
// Styled Components
// ============================================================

const SecretBox = styled.div`
    display: flex;
    flex-direction: column;
    gap: 8px;
`

const SecretLabel = styled.p`
    margin: 0;
    font-size: var(--font-size-small);
    font-weight: var(--font-weight-bold);
    color: var(--color-danger);
`

const SecretValue = styled.div`
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 12px;
    background-color: var(--color-card-secondary-bg);
    border-radius: 8px;
    border: 1px solid var(--color-label-border);

    code {
        flex: 1;
        font-family: var(--font-family-monospace);
        font-size: 13px;
        line-height: 1.5;
        color: var(--color-font-regular);
        word-break: break-all;
    }
`

const CopyBtn = styled.button`
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 6px;
    border-radius: 6px;
    border: 1px solid var(--color-label-border);
    background-color: var(--color-card-bg);
    color: var(--color-font-secondary);
    cursor: pointer;
    transition: all 0.2s ease;
    flex-shrink: 0;

    svg {
        width: 16px;
        height: 16px;
    }

    &:hover {
        background-color: var(--color-primary-selected);
        color: var(--color-primary-500);
        border-color: var(--color-primary-500);
    }
`
