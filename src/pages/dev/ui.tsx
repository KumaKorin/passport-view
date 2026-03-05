import { StopIcon } from '@ui/BigIcons.ui'
import { Button } from '@ui/Button.ui'
import { Container } from '@ui/Container.ui'
import Stepper from '@widgets/common/Stepper.widget'
import { useState } from 'react'

const UIPage = () => {
    const [currentStep, setCurrentStep] = useState<number>(1)
    const [nowError, setNowError] = useState<boolean>(false)
    const [currentShimmer, setCurrentShimmer] = useState<boolean>(false)
    return (
        <Container>
            {StopIcon({ bg: 'red', size: 120 })}
            <Button variant="primary">Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="disabled" disabled>
                Disabled
            </Button>
            <br />
            <br />

            <Stepper
                steps={[
                    { title: 'Step 1', description: 'Description for Step 1' },
                    { title: 'Step 2', description: 'Description for Step 2' },
                    { title: 'Step 3', description: 'Description for Step 3' },
                    { title: 'Step 4', description: 'Description for Step 4' }
                ]}
                current={currentStep}
                currentError={nowError}
                shimmer={currentShimmer}
            />
            <Button variant="primary" onClick={() => setCurrentStep((s) => (s + 1) % 4)}>
                Next Step
            </Button>
            <Button variant="secondary" onClick={() => setNowError((e) => !e)}>
                Toggle Error
            </Button>
            <Button variant="secondary" onClick={() => setCurrentShimmer((s) => !s)}>
                Toggle Shimmer
            </Button>
        </Container>
    )
}

export default UIPage
