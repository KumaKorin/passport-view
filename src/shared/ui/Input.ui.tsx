import styled from '@emotion/styled'
import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react'

type Props = {
    icon?: ReactNode
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'children'>

export const Input = forwardRef<HTMLInputElement, Props>(({ icon, className, ...props }, ref) => {
    return (
        <Wrapper className={className}>
            {icon ? <IconSlot aria-hidden="true">{icon}</IconSlot> : null}
            <StyledInput ref={ref} $hasIcon={!!icon} {...props} />
        </Wrapper>
    )
})

Input.displayName = 'Input'

const Wrapper = styled.div`
    position: relative;
    display: inline-flex;
    width: 100%;
`

const IconSlot = styled.div`
    position: absolute;
    left: 14px;
    top: 50%;
    transform: translateY(-50%);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    pointer-events: none;
    opacity: 0.65;

    font-size: var(--font-size-regular);

    svg {
        display: block;
    }
`

const StyledInput = styled.input<{ $hasIcon: boolean }>`
    width: 100%;
    background-color: var(--color-input-bg);
    border: 1px solid var(--color-input-border);
    padding: 8px 12px;
    padding-left: ${(p) => (p.$hasIcon ? '40px' : '8px')};
    border-radius: 8px;
    color: var(--color-input-text);
    transition: all 0.2s;
    font-size: var(--font-size-small);

    :focus {
        outline: none;
        border: 1.2px solid var(--color-input-border-hover);
    }

    :hover {
        border: 1.2px solid var(--color-input-border-hover);
    }

    ::placeholder {
        color: var(--color-input-placeholder);
    }
`
