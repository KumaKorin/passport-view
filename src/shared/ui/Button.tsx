import styled from '@emotion/styled'
import type { ButtonHTMLAttributes, ReactNode } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant: 'primary' | 'secondary' | 'gradient'
    children: ReactNode
}

const Button = ({ variant = 'primary', children, ...rest }: ButtonProps) => {
    return (
        <StyledButton variant={variant} {...rest}>
            {children}
        </StyledButton>
    )
}

export default Button

const StyledButton = styled.button<{ variant: string }>`
    padding: 10px 30px;
    border-radius: 8px;
    font-weight: 500;
    cursor: pointer;
    border: none;
    transition: all 0.2s ease;
    font-size: var(--font-size-regular);

    ${({ variant }) =>
        variant === 'gradient' &&
        `
      background: var(--btn-gradient-bg);
      color: white;
    `}

    ${({ variant }) =>
        variant === 'primary' &&
        `
      background: var(--btn-primary-bg);
      color: var(--btn-primary-text);
    `}

    ${({ variant }) =>
        variant === 'secondary' &&
        `
      background: transparent;
      color: var(--btn-secondary-text);
      border: 2px solid var(--btn-secondary-border);
    `}
`
