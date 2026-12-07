import { css, keyframes } from '@emotion/react'
import styled from '@emotion/styled'
import { motion } from 'framer-motion'
import type { CSSProperties, ReactNode } from 'react'

const shimmer = keyframes`
    0% {
        background-position: 100% 0;
    }
    100% {
        background-position: -100% 0;
    }
`

const shimmerBase = css`
    background: linear-gradient(
        90deg,
        var(--color-l-base-100) 25%,
        var(--color-l-base-200) 50%,
        var(--color-l-base-100) 75%
    );
    background-size: 200% 100%;
    animation: ${shimmer} 1.5s ease-in-out infinite;

    @media (prefers-reduced-motion: reduce) {
        animation: none;
        background: var(--color-l-base-100);
    }
`

export const SkeletonBox = styled.div<{
    $width?: string
    $height?: string
    $radius?: string
}>`
    width: ${({ $width }) => $width ?? '100%'};
    height: ${({ $height }) => $height ?? '16px'};
    border-radius: ${({ $radius }) => $radius ?? '6px'};
    flex-shrink: 0;
    ${shimmerBase}
`

export const SkeletonText = styled(SkeletonBox)`
    height: ${({ $height }) => $height ?? '14px'};
    border-radius: ${({ $radius }) => $radius ?? '4px'};
`

export const SkeletonCircle = styled.div<{
    $size?: string
    $radius?: string
}>`
    width: ${({ $size }) => $size ?? '36px'};
    height: ${({ $size }) => $size ?? '36px'};
    border-radius: ${({ $radius }) => $radius ?? '50%'};
    flex-shrink: 0;
    ${shimmerBase}
`

interface SoftRevealProps {
    children: ReactNode
    className?: string
    style?: CSSProperties
}

export const SoftReveal = ({ children, className, style }: SoftRevealProps) => {
    return (
        <motion.div
            className={className}
            style={style}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        >
            {children}
        </motion.div>
    )
}
