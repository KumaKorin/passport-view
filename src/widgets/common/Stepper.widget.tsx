import styled from '@emotion/styled'
import type React from 'react'

type Step = {
    title: string
    description: string
}

interface StepperProps {
    steps: Step[]
    current: number
    currentError?: boolean
    currentAbort?: boolean
    shimmer?: boolean
    style?: React.CSSProperties
}

const stepperChecker = (steps: Step[], current: number) => {
    const total = steps.length
    if (total <= 1) return { status: false, message: '错误的Stepper用例！至少包含2个步骤' }
    if (current < 0 || current >= total) return { status: false, message: '错误的Stepper用例！current值超出范围' }
    if (total > 6) return { status: false, message: '错误的Stepper用例！步骤数过多可能导致显示问题' }
    return { status: true, message: 'Stepper用例检查通过' }
}

const Stepper = ({ steps, current, currentError, currentAbort, shimmer, style }: StepperProps) => {
    const checkResult = stepperChecker(steps, current)
    if (!checkResult.status) {
        return <ErrorMessage>{checkResult.message}</ErrorMessage>
    }

    return (
        <Container style={style}>
            <StepperContainer>
                {steps.map((step, index) => (
                    <StepperItem key={index} title={step.description}>
                        <div
                            className={`icon ${currentError && index === current ? 'error' : currentAbort && index === current ? 'abort' : index < current ? 'completed' : index === current ? 'current' : 'incomplete'}`}
                        >
                            {index + 1}
                        </div>
                        <div className="stepTitle">{step.title}</div>
                    </StepperItem>
                ))}
                <StepperProgress total={steps.length} current={current} shimmer={shimmer} />
            </StepperContainer>
        </Container>
    )
}

export default Stepper

const ErrorMessage = styled.span`
    font-size: var(--font-size-large);
    color: var(--color-danger);
`

const Container = styled.div`
    width: min(100%, 960px);
    height: 100%;
    margin: 0 auto;
`

const StepperContainer = styled.div`
    display: flex;
    position: relative;
    align-items: center;
    justify-content: space-between;
    width: 100%;
`

const StepperItem = styled.div`
    display: flex;
    flex-direction: column;
    align-items: center;

    .icon {
        width: 64px;
        height: 64px;
        border-radius: 50%;
        background-color: var(--stepper-incomplete-bg);
        color: #fff;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: var(--font-size-medium);
        font-weight: var(--font-weight-bold);

        transition: background-color 0.5s ease;

        &.completed {
            background-color: var(--stepper-complete-bg);
            transition-delay: 0.2s;
        }

        &.current {
            background-color: var(--stepper-current-bg);
            transition-delay: 0.2s;
        }

        &.error {
            background-color: var(--stepper-error-bg);
        }
    }

    .stepTitle {
        margin-top: 8px;
        font-size: var(--font-size-small);
        color: var(--color-font-secondary);
    }

    z-index: 3;
`

interface StepperProgressProps {
    total: number
    current: number
    shimmer?: boolean
}

const StepperProgress = styled.div<StepperProgressProps>`
    position: absolute;

    box-sizing: border-box;

    top: 32px;
    right: 16px;
    left: 16px;
    height: 4px;
    width: auto;
    pointer-events: none;

    ::before {
        content: '';
        position: absolute;
        height: 100%;
        width: 100%;
        background-color: var(--stepper-line-incomplete-bg);
        z-index: 1;
    }

    ::after {
        content: '';
        position: absolute;
        height: 100%;
        width: ${({ total, current }) => `${(current / (total - 1)) * 100}%`};

        ${({ shimmer }) =>
            shimmer
                ? `
        background: linear-gradient(
            45deg,
            var(--color-primary-200) 0%,
            var(--color-primary-200) 35%,
            var(--color-primary-700) 50%,
            var(--color-primary-200) 65%,
            var(--color-primary-200) 100%
        );

        background-size: 300% 100%;
        background-position: 0% center;
        animation: shimmer 3s infinite ease-in-out;`
                : `
        background-color: var(--stepper-line-complete-bg);`}

        transition: width 0.5s ease;
        z-index: 2;
    }

    @keyframes shimmer {
        0% {
            background-position: 100% center;
        }
        100% {
            background-position: 0% center;
        }
    }
`
