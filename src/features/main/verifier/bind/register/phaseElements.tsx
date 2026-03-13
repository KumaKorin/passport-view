import styled from '@emotion/styled'
import { Button } from '@ui/Button.ui'
import { Input } from '@ui/Input.ui'
import { FaKey, FaUnlock } from 'react-icons/fa6'
import { MdEmail } from 'react-icons/md'
import { Link } from 'react-router'

export const RegisterToBindPhaseElement = ({
    currentPhase,
    buttonActions
}: {
    currentPhase: 'fill' | 'verify' | 'complete'
    buttonActions: () => void
}) => {
    return currentPhase === 'fill' ? (
        <StyledForm
            key="fillInformation"
            onSubmit={(e) => {
                e.preventDefault()
            }}
        >
            <InputGroup>
                <StyledInput placeholder={'请输入邮箱地址'} id="email" name="email" icon={<MdEmail />}></StyledInput>
                <StyledInput placeholder={'请输入密码'} id="password" name="password" icon={<FaKey />}></StyledInput>
            </InputGroup>
            <StyledBtn
                variant="primary"
                type="submit"
                onClick={() => {
                    buttonActions()
                }}
            >
                下一步
            </StyledBtn>
            <TipsGroup>
                {/*Todo: 这里的链接地址需要修改为绑定方式选择页*/}
                <Link to="/bind">已有账户？点击重新选择绑定方式。</Link>
            </TipsGroup>
        </StyledForm>
    ) : (
        <StyledForm
            key="verifyEmail"
            onSubmit={(e) => {
                e.preventDefault()
            }}
        >
            <InputGroup>
                <StyledInput
                    placeholder={'请输入邮件验证码'}
                    id="emailCode"
                    name="emailCode"
                    icon={<FaUnlock />}
                ></StyledInput>
            </InputGroup>
            <StyledBtn
                variant="primary"
                type="submit"
                onClick={() => {
                    buttonActions()
                }}
            >
                验证邮箱
            </StyledBtn>
        </StyledForm>
    )
}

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
