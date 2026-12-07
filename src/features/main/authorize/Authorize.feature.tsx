import styled from '@emotion/styled'
import { useAuthorizeAPI } from '@features/main/authorize/useAuthorizeAPI'
import { SkeletonBox, SkeletonCircle, SkeletonText, SoftReveal } from '@ui/Skeleton.ui'
import AuthorizeCardWidget from '@widgets/authorize/AuthorizeCard.widget'
import AuthorizeElevateWidget from '@widgets/authorize/AuthorizeElevate.widget'
import AuthorizeStatusWidget from '@widgets/authorize/AuthorizeStatus.widget'
import Stepper from '@widgets/common/Stepper.widget'
import { AnimatePresence } from 'framer-motion'

const AuthorizeSkeleton = () => (
    <SkeletonCard>
        <SkeletonHeader>
            <SkeletonIconRow>
                <SkeletonCircle $size="48px" $radius="12px" />
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
                    <SkeletonText $width="120px" $height="18px" />
                    <SkeletonText $width="160px" $height="12px" />
                </div>
            </SkeletonIconRow>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '160px' }}>
                <SkeletonText $width="80px" $height="16px" />
                <SkeletonText $width="150px" $height="12px" />
            </div>
        </SkeletonHeader>
        <SkeletonDivider />
        <SkeletonText $width="100px" $height="22px" />
        <SkeletonText $width="200px" $height="14px" />
        <SkeletonBox $height="64px" $radius="14px" style={{ marginTop: '8px' }} />
        <SkeletonBox $height="64px" $radius="14px" />
        <SkeletonActions>
            <SkeletonBox $width="112px" $height="36px" $radius="8px" />
            <SkeletonBox $width="112px" $height="36px" $radius="8px" />
        </SkeletonActions>
    </SkeletonCard>
)

const AuthorizeFeature = () => {
    const {
        step,
        activeStep,
        subjectType,
        appInfo,
        subjects,
        selectedSubject,
        redirectUrl,
        errorMessage,
        submitting,
        countdown,
        loginSwitchUrl,
        handleSubjectSelect,
        handleElevate,
        handleConfirm,
        handleAuthorize,
        handleBackToSelect,
        handleAbort
    } = useAuthorizeAPI()

    const steps = [
        { title: '应用发起请求', description: '验证应用信息' },
        step === 'elevate'
            ? { title: '验证主会话', description: '提升会话权限' }
            : subjectType === 'user'
              ? { title: '确认主账号', description: '以主账号继续授权' }
              : { title: '选择身份', description: '选择要授权的Profile' },
        { title: '确认授权', description: '确认授权信息' },
        { title: '授权完成', description: '授权已成功' }
    ]

    const renderContent = () => {
        if (step === 'loading') {
            return (
                <SoftReveal key="loading" style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
                    <AuthorizeSkeleton />
                </SoftReveal>
            )
        }

        if (step === 'elevate') {
            return (
                <SoftReveal key="elevate" style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
                    <AuthorizeElevateWidget
                        submitting={submitting}
                        loginSwitchUrl={loginSwitchUrl}
                        onElevate={handleElevate}
                        onAbort={handleAbort}
                    />
                </SoftReveal>
            )
        }

        if (step === 'failed' || step === 'aborted') {
            return (
                <SoftReveal key="status" style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
                    <StatusCard>
                        <AuthorizeStatusWidget
                            status={step === 'failed' ? 'failed' : 'aborted'}
                            appName={appInfo?.name || '未知应用'}
                            appUrl={appInfo?.app_url || '/'}
                            subjectType={subjectType}
                            profileName={selectedSubject?.name}
                            redirectUrl={redirectUrl || undefined}
                            errorMessage={errorMessage || undefined}
                        />
                    </StatusCard>
                </SoftReveal>
            )
        }

        if (step === 'success') {
            return (
                <SoftReveal key="success" style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
                    <StatusCard>
                        <AuthorizeStatusWidget
                            status="success"
                            appName={appInfo?.name || '未知应用'}
                            appUrl={appInfo?.app_url || '/'}
                            subjectType={subjectType}
                            profileName={selectedSubject?.name}
                            redirectUrl={redirectUrl || undefined}
                            countdown={countdown}
                        />
                    </StatusCard>
                </SoftReveal>
            )
        }

        return (
            <SoftReveal key="authorize-card" style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
                <AuthorizeCardWidget
                    step={step}
                    subjectType={subjectType}
                    app={appInfo}
                    subjects={subjects}
                    selectedSubject={selectedSubject}
                    submitting={submitting}
                    loginSwitchUrl={loginSwitchUrl}
                    onSubjectSelect={handleSubjectSelect}
                    onConfirm={step === 'select' ? handleConfirm : handleAuthorize}
                    onAbort={handleAbort}
                    onBackToSelect={handleBackToSelect}
                />
            </SoftReveal>
        )
    }

    return (
        <Wrapper>
            <Stepper
                steps={steps}
                current={step === 'success' ? 3 : activeStep}
                currentError={step === 'failed'}
                currentAbort={step === 'aborted'}
                shimmer={step === 'loading' || step === 'select' || step === 'elevate'}
            />
            <AnimatePresence mode="wait">{renderContent()}</AnimatePresence>
        </Wrapper>
    )
}

export default AuthorizeFeature

const Wrapper = styled.div`
    display: flex;
    flex-direction: column;
    gap: 72px;
    width: min(100%, 618px);
    margin: 72px auto;
    justify-content: center;
    align-items: center;
`

const SkeletonCard = styled.div`
    width: min(100%, 512px);
    padding: 32px 38px;
    background-color: var(--color-card-bg);
    border-radius: 8px;
    box-shadow: 0 0px 12px var(--color-shadow);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 14px;
`

const SkeletonHeader = styled.div`
    width: 100%;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 16px;
`

const SkeletonIconRow = styled.div`
    display: flex;
    align-items: center;
    gap: 14px;
    flex: 1;
`

const SkeletonDivider = styled.hr`
    width: 100%;
    border: none;
    border-top: 1px solid var(--color-divider);
    margin: 10px 0;
`

const SkeletonActions = styled.div`
    display: flex;
    gap: 32px;
    margin-top: 12px;
`

const StatusCard = styled.div`
    width: min(100%, 512px);
    padding: 32px 38px;
    background-color: var(--color-card-bg);
    border-radius: 8px;
    display: flex;
    flex-direction: column;
    align-items: center;
    box-shadow: 0 0px 12px var(--color-shadow);
`
