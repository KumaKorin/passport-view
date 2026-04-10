import styled from '@emotion/styled'
import { motion } from 'framer-motion'
import type React from 'react'

interface CardProps {
    title?: string
    children: React.ReactNode
    className?: string
}

const DashCard = ({ title, children, className }: CardProps) => {
    return (
        <Container
            className={className}
            whileHover={{ y: -4, boxShadow: '0 8px 24px var(--color-shadow)' }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        >
            {title && <Title>{title}</Title>}
            {children}
        </Container>
    )
}

export default DashCard

const Container = styled(motion.div)`
    display: flex;
    flex-direction: column;

    width: 100%;
    box-sizing: border-box;
    background-color: var(--color-card-bg);
    border-radius: 8px;

    padding: 24px;

    box-shadow: 0 2px 10px var(--color-shadow);
`

const Title = styled.h2`
    font-size: var(--font-size-xmedium);
    font-weight: var(--font-weight-bold);
    color: var(--color-font-regular);
    margin: 0;
`
