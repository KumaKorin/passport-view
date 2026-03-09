import styled from '@emotion/styled'
import AuthorizeCardWidget from '@widgets/authorize/AuthorizeCard.widget'
import Stepper from '@widgets/common/Stepper.widget'

const steps = [
    { title: '应用发起请求', description: '应用发起授权请求' },
    { title: '用户授权', description: '用户确认授权信息' },
    { title: '完成', description: '完成授权过程' }
]

const AuthorizeFeature = () => {
    return (
        <Wrapper>
            <Stepper steps={steps} current={1} shimmer={true} />
            <AuthorizeCardWidget />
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
