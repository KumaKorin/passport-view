import styled from '@emotion/styled'
import { Button } from '@ui/Button.ui'
import { Input } from '@ui/Input.ui'
import Stepper from '@ui/Stepper.ui'
import { FaKey } from 'react-icons/fa6'
import { MdEmail } from 'react-icons/md'
import { Link } from 'react-router'

// TODO: 抽离组件至 widgets 目录

const RegisterToBindFeature = () => {
    return (
        <Wrapper>
            <Stepper
                steps={[
                    { title: '选择绑定模式', description: '选择绑定模式' },
                    { title: '填写账户信息', description: '填写信息来注册您的账户' },
                    { title: '验证邮箱', description: '验证您的邮箱地址' },
                    { title: '完成绑定', description: '完成绑定过程' }
                ]}
                current={1}
                shimmer={true}
                currentError={false}
            />
            <Container>
                <Title>注册并绑定</Title>
                <CurrentPlayerTip>
                    正在处理身份 <span>XXX</span> 的绑定
                </CurrentPlayerTip>
                <StyledForm
                    onSubmit={(e) => {
                        e.preventDefault()
                        alert('功能尚未实现')
                    }}
                >
                    <InputGroup>
                        <StyledInput
                            placeholder={'请输入邮箱地址'}
                            id="email"
                            name="email"
                            icon={<MdEmail />}
                        ></StyledInput>
                        <StyledInput
                            placeholder={'请输入密码'}
                            id="password"
                            name="password"
                            icon={<FaKey />}
                        ></StyledInput>
                    </InputGroup>
                    <StyledBtn variant="primary" type="submit">
                        下一步
                    </StyledBtn>
                    <TipsGroup>
                        {/*Todo: 这里的链接地址需要修改为绑定方式选择页*/}
                        <Link to="mailto:support@miaomc.cn">已有账户？点击重新选择绑定方式。</Link>
                    </TipsGroup>
                </StyledForm>
            </Container>
        </Wrapper>
    )
}

export default RegisterToBindFeature

const CurrentPlayerTip = styled.p`
    margin: 8px 0 0 0;
    font-size: var(--font-size-regular);
    color: var(--color-font-regular);
    span {
        font-weight: var(--font-weight-bold);
        color: var(--color-font-emphasis);
    }
`

const TipsGroup = styled.div`
    display: flex;
    width: min(100%, 230px);
    margin-top: 32px;
    justify-content: center;
    a {
        display: inline-block;
        text-decoration: none;
        color: var(--color-font-secondary);
        font-size: var(--font-size-small);
        gap: 16px;
    }
`

const StyledBtn = styled(Button)`
    width: min(100%, 300px);
    font-size: var(--font-size-small);
    padding: 8px 32px;
    margin-top: 32px;
`

const InputGroup = styled.div`
    display: flex;
    flex-direction: column;
    gap: 16px;
    width: 100%;
`

const StyledInput = styled(Input)`
    width: min(100%, 300px);
    margin: 0 auto;

    transition: all 0.2s;
`

const StyledForm = styled.form`
    width: 100%;
    max-width: 400px;
    padding: 24px;
    background-color: var(--color-card-bg);
    border-radius: 8px;
    display: flex;
    flex-direction: column;
    align-items: center;
    user-select: none;
`

const Wrapper = styled.div`
    display: flex;
    flex-direction: column;
    gap: 72px;
    width: min(100%, 728px);
    margin: 72px auto;
    justify-content: center;
    align-items: center;
`

const Container = styled.div`
    width: min(100%, 512px);
    padding: 24px;
    background-color: var(--color-card-bg);
    border-radius: 8px;
    box-shadow: 0 0px 12px var(--color-shadow);
    display: flex;
    flex-direction: column;
    align-items: center;
    user-select: none;
`

const Title = styled.h2`
    position: relative;
    margin-top: 18px;
    font-size: var(--font-size-large);
    font-weight: var(--font-weight-bold);
    color: var(--color-primary);
    display: inline-block;
    transition: all 0.2s ease;

    &:hover {
        transform: scale(1.03);
    }

    &::after {
        content: 'REGISTER';
        position: absolute;

        left: 50%;
        top: 50%;
        transform: translate(-50%, -50%);

        font-size: var(--font-size-2xlarge);
        font-weight: var(--font-weight-bold);

        background: var(--color-gradient-primary);
        background-clip: text;
        -webkit-text-fill-color: transparent;

        opacity: 0.1;
        pointer-events: none;
    }
`
