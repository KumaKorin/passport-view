import styled from '@emotion/styled'
import { useAuthorizeAPI } from '@features/main/authorize/useAuthorizeAPI'
import AuthorizeCardWidget from '@widgets/authorize/AuthorizeCard.widget'
import AuthorizeStatusWidget from '@widgets/authorize/AuthorizeStatus.widget'
import Stepper from '@widgets/common/Stepper.widget'

const STEPS = [
    { title: '应用发起请求', description: '验证应用信息' },
    { title: '选择身份', description: '选择要授权的Profile' },
    { title: '确认授权', description: '确认授权信息' },
    { title: '授权完成', description: '授权已成功' }
]

const AuthorizeFeature = () => {
    const {
        step,
        activeStep,
        appInfo,
        profiles,
        selectedProfile,
        redirectUrl,
        countdown,
        handleProfileSelect,
        handleConfirm,
        handleAuthorize,
        handleAbort
    } = useAuthorizeAPI()

    if (step === 'loading') {
        return (
            <Wrapper>
                <Stepper steps={STEPS} current={0} shimmer={true} />
                <LoadingCard>正在验证应用信息...</LoadingCard>
            </Wrapper>
        )
    }

    if (step === 'failed' || step === 'aborted') {
        return (
            <Wrapper>
                <Stepper
                    steps={STEPS}
                    current={activeStep}
                    currentError={step === 'failed'}
                    currentAbort={step === 'aborted'}
                />
                <StatusCard>
                    <AuthorizeStatusWidget
                        status={step === 'failed' ? 'failed' : 'aborted'}
                        appName={appInfo?.name || '未知应用'}
                        appUrl={appInfo?.app_url || '/'}
                        profileName={selectedProfile?.name}
                        redirectUrl={redirectUrl || undefined}
                    />
                </StatusCard>
            </Wrapper>
        )
    }

    if (step === 'success') {
        return (
            <Wrapper>
                <Stepper steps={STEPS} current={3} />
                <StatusCard>
                    <AuthorizeStatusWidget
                        status="success"
                        appName={appInfo?.name || '未知应用'}
                        appUrl={appInfo?.app_url || '/'}
                        profileName={selectedProfile?.name}
                        redirectUrl={redirectUrl || undefined}
                        countdown={countdown}
                    />
                </StatusCard>
            </Wrapper>
        )
    }

    return (
        <Wrapper>
            <Stepper steps={STEPS} current={activeStep} shimmer={step === 'select'} />
            <AuthorizeCardWidget
                step={step}
                app={
                    appInfo
                        ? {
                              name: appInfo.name,
                              url: appInfo.app_url || '',
                              description: appInfo.description || '暂无描述',
                              icon: appInfo.app_icon || '',
                              verified: true
                          }
                        : undefined
                }
                profiles={profiles}
                selectedProfile={selectedProfile}
                onProfileSelect={handleProfileSelect}
                onConfirm={step === 'select' ? handleConfirm : handleAuthorize}
                onAbort={handleAbort}
            />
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

const LoadingCard = styled.div`
    width: min(100%, 512px);
    padding: 64px 38px;
    background-color: var(--color-card-bg);
    border-radius: 8px;
    display: flex;
    justify-content: center;
    align-items: center;
    font-size: var(--font-size-medium);
    color: var(--color-font-secondary);
`

const StatusCard = styled.div`
    width: min(100%, 512px);
    padding: 32px 38px;
    background-color: var(--color-card-bg);
    border-radius: 8px;
    display: flex;
    flex-direction: column;
    align-items: center;
`
