import styled from '@emotion/styled'
import { Input } from '@ui/Input.ui'

type TransferTargetType = 'email' | 'userId'

interface TransferFormWidgetProps {
    type: TransferTargetType
    onTypeChange: (t: TransferTargetType) => void
    value: string
    onValueChange: (v: string) => void
    password: string
    onPasswordChange: (v: string) => void
    disabled?: boolean
}

const TransferFormWidget = ({
    type,
    onTypeChange,
    value,
    onValueChange,
    password,
    onPasswordChange,
    disabled = false
}: TransferFormWidgetProps) => {
    return (
        <FormBody>
            <TypeGroup>
                <TypeBtn
                    className={type === 'email' ? 'active' : ''}
                    onClick={() => !disabled && onTypeChange('email')}
                    type="button"
                >
                    邮箱
                </TypeBtn>
                <TypeBtn
                    className={type === 'userId' ? 'active' : ''}
                    onClick={() => !disabled && onTypeChange('userId')}
                    type="button"
                >
                    用户 ID
                </TypeBtn>
            </TypeGroup>
            <Input
                type={type === 'email' ? 'email' : 'text'}
                value={value}
                placeholder={type === 'email' ? '请输入目标邮箱' : '请输入目标用户 ID'}
                onChange={(e) => onValueChange(e.target.value)}
                disabled={disabled}
            />
            <Input
                type="password"
                value={password}
                placeholder="请输入您的密码以确认转移"
                onChange={(e) => onPasswordChange(e.target.value)}
                disabled={disabled}
            />
        </FormBody>
    )
}

export default TransferFormWidget

// ============================================================
// Styled Components
// ============================================================

const FormBody = styled.div`
    display: flex;
    flex-direction: column;
    gap: 12px;
`

const TypeGroup = styled.div`
    display: flex;
    gap: 8px;
`

const TypeBtn = styled.button`
    flex: 1;
    padding: 8px 0;
    border-radius: 8px;
    border: 1px solid var(--color-label-border);
    background-color: var(--color-card-secondary-bg);
    color: var(--color-font-secondary);
    font-size: var(--font-size-small);
    cursor: pointer;
    transition: all 0.2s ease;

    &.active {
        background-color: var(--color-primary-selected);
        border-color: var(--color-primary-500);
        color: var(--color-primary-700);
        font-weight: var(--font-weight-bold);
    }

    &:hover:not(.active) {
        background-color: var(--color-label-bg);
    }
`
