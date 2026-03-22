import styled from '@emotion/styled'
import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router'

type ButtonVariant = 'primary' | 'secondary' | 'gradient' | 'disabled' | 'safe' | 'ghost' | 'danger' | 'dangerGhost'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant: ButtonVariant
    children: ReactNode
}

export const Button = ({ variant = 'primary', children, ...rest }: ButtonProps) => {
    return (
        <StyledButton variant={variant} {...rest}>
            {children}
        </StyledButton>
    )
}

interface LinkButtonProps extends ButtonProps {
    to: string
}

export const LinkButton = ({ variant = 'primary', to, children, ...rest }: LinkButtonProps) => {
    return (
        <Link to={to}>
            <StyledButton variant={variant} {...rest}>
                {children}
            </StyledButton>
        </Link>
    )
}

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
    :hover {
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        transform: scale(1.02);
    }
    `}

    ${({ variant }) =>
        variant === 'primary' &&
        `
    background: var(--btn-primary-bg);
    color: var(--btn-primary-text);
    :hover {
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        transform: scale(1.02);
    }
    `}

    ${({ variant }) =>
        variant === 'safe' &&
        `
    background: var(--btn-safe-bg);
    color: var(--btn-safe-text);
    :hover {
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        transform: scale(1.02);
    }
    `}

    ${({ variant }) =>
        variant === 'danger' &&
        `
    background: var(--btn-danger-bg);
    color: var(--btn-danger-text);
    :hover {
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        transform: scale(1.02);
    }
    `}

    ${({ variant }) =>
        variant === 'dangerGhost' &&
        `
    border: 1px solid var(--btn-danger-border);
    background: transparent;
    color: var(--color-danger);
    :hover {
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        transform: scale(1.02);
    }
    `}


    ${({ variant }) =>
        variant === 'secondary' &&
        `
      background: var(--btn-secondary-bg);
      color: var(--btn-secondary-text);
      border: 1px solid var(--btn-secondary-border);
        :hover {
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
            transform: scale(1.02);
        }
    `}

    ${({ variant }) =>
        variant === 'ghost' &&
        `
      background: transparent;
      color: var(--btn-secondary-text);
      border: 2px solid var(--btn-secondary-border);
        :hover {
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
            transform: scale(1.02);
        }
    `}

    ${({ variant }) =>
        variant === 'disabled' &&
        `
      background: var(--btn-disabled-bg);
      color: var(--btn-disabled-text);
      cursor: not-allowed;
      box-shadow: none;
      transform: none;
    `}
`
