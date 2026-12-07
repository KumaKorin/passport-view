import styled from '@emotion/styled'
import { Input } from '@ui/Input.ui'
import { type ComponentPropsWithoutRef, forwardRef } from 'react'

interface OtpInputProps extends ComponentPropsWithoutRef<typeof Input> {
    cooldown: number
    resending?: boolean
    onResend: () => void
}

export const OtpInput = forwardRef<HTMLInputElement, OtpInputProps>(
    ({ cooldown, resending = false, onResend, className, ...inputProps }, ref) => {
        const isDisabled = Boolean(inputProps.disabled) || resending || cooldown > 0
        const buttonLabel = resending ? '发送中...' : cooldown > 0 ? `重新发送 (${cooldown}s)` : '重新发送验证码'

        return (
            <Wrapper className={className}>
                <Input ref={ref} {...inputProps} />
                <ActionRow>
                    <ResendButton type="button" disabled={isDisabled} onClick={onResend}>
                        {buttonLabel}
                    </ResendButton>
                </ActionRow>
            </Wrapper>
        )
    }
)

OtpInput.displayName = 'OtpInput'

const Wrapper = styled.div`
    display: flex;
    flex-direction: column;
    gap: 8px;
    width: 100%;
`

const ActionRow = styled.div`
    display: flex;
    justify-content: flex-end;
    width: 100%;
`

const ResendButton = styled.button`
    background: none;
    border: none;
    padding: 2px 0;
    color: var(--color-primary);
    font-size: var(--font-size-xsmall);
    font-family: inherit;
    cursor: pointer;
    transition: opacity 0.15s ease;

    &:hover:not(:disabled) {
        opacity: 0.8;
        text-decoration: underline;
    }

    &:disabled {
        color: var(--color-font-secondary);
        cursor: not-allowed;
        opacity: 0.7;
    }
`
