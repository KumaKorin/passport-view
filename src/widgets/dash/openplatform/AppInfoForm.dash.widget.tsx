import styled from '@emotion/styled'
import { Input } from '@ui/Input.ui'
import ScopeSelector from '@widgets/dash/openplatform/ScopeSelector.dash.widget'
import { FaAlignLeft, FaGlobe, FaImage, FaTag } from 'react-icons/fa6'

interface AppInfoFormWidgetProps {
    mode: 'create' | 'edit'
    name: string
    onNameChange: (v: string) => void
    desc: string
    onDescChange: (v: string) => void
    url: string
    onUrlChange: (v: string) => void
    icon: string
    onIconChange: (v: string) => void
    scopes?: string[]
    onScopesChange?: (v: string[]) => void
    pairwise?: boolean
    onPairwiseChange?: (v: boolean) => void
    disabled?: boolean
}

const AppInfoFormWidget = ({
    mode,
    name,
    onNameChange,
    desc,
    onDescChange,
    url,
    onUrlChange,
    icon,
    onIconChange,
    scopes,
    onScopesChange,
    pairwise,
    onPairwiseChange,
    disabled = false
}: AppInfoFormWidgetProps) => {
    return (
        <FormBody>
            <Section>
                <SectionTitle>基本信息</SectionTitle>
                <FieldGroup>
                    <Field>
                        <FieldLabel>
                            <FaTag />
                            应用名称 <Required>*</Required>
                        </FieldLabel>
                        <Input
                            type="text"
                            value={name}
                            placeholder="例如：我的应用"
                            onChange={(e) => onNameChange(e.target.value)}
                            disabled={disabled}
                        />
                    </Field>
                    <Field>
                        <FieldLabel>
                            <FaAlignLeft />
                            应用描述 <Required>*</Required>
                        </FieldLabel>
                        <Input
                            type="text"
                            value={desc}
                            placeholder="简要描述你的应用用途"
                            onChange={(e) => onDescChange(e.target.value)}
                            disabled={disabled}
                        />
                    </Field>
                </FieldGroup>
            </Section>

            <Section>
                <SectionTitle>URL 配置</SectionTitle>
                <FieldGroup>
                    <Field>
                        <FieldLabel>
                            <FaGlobe />
                            应用 URL <Required>*</Required>
                        </FieldLabel>
                        <Input
                            type="url"
                            value={url}
                            placeholder="https://example.com"
                            onChange={(e) => onUrlChange(e.target.value)}
                            disabled={disabled}
                        />
                    </Field>
                    <Field>
                        <FieldLabel>
                            <FaImage />
                            图标 URL <Optional>可选</Optional>
                        </FieldLabel>
                        <Input
                            type="url"
                            value={icon}
                            placeholder="https://example.com/icon.png"
                            onChange={(e) => onIconChange(e.target.value)}
                            disabled={disabled}
                        />
                    </Field>
                </FieldGroup>
            </Section>

            {mode === 'create' && scopes !== undefined && onScopesChange && (
                <Section>
                    <SectionTitle>权限范围</SectionTitle>
                    <ScopeSelector value={scopes} onChange={onScopesChange} disabled={disabled} />
                </Section>
            )}

            {mode === 'create' && pairwise !== undefined && onPairwiseChange && (
                <Section>
                    <SectionTitle>高级选项</SectionTitle>
                    <PairwiseCard>
                        <PairwiseLabel>
                            <PairwiseCheckbox
                                type="checkbox"
                                checked={pairwise}
                                onChange={(e) => onPairwiseChange(e.target.checked)}
                                disabled={disabled}
                            />
                            <PairwiseText>
                                <PairwiseTitle>启用 Pairwise 标识</PairwiseTitle>
                                <PairwiseDesc>
                                    不同应用将使用不同的匿名标识，保护用户隐私。创建后不可变更。
                                </PairwiseDesc>
                            </PairwiseText>
                        </PairwiseLabel>
                    </PairwiseCard>
                </Section>
            )}
        </FormBody>
    )
}

export default AppInfoFormWidget

// ============================================================
// Styled Components
// ============================================================

const FormBody = styled.div`
    display: flex;
    flex-direction: column;
    gap: 20px;
`

const Section = styled.div`
    display: flex;
    flex-direction: column;
    gap: 12px;
`

const SectionTitle = styled.h4`
    margin: 0;
    font-size: var(--font-size-xsmall);
    font-weight: var(--font-weight-bold);
    color: var(--color-font-secondary);
    text-transform: uppercase;
    letter-spacing: 0.5px;
`

const FieldGroup = styled.div`
    display: flex;
    flex-direction: column;
    gap: 14px;
`

const Field = styled.div`
    display: flex;
    flex-direction: column;
    gap: 6px;
`

const FieldLabel = styled.label`
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: var(--font-size-small);
    font-weight: var(--font-weight-bold);
    color: var(--color-font-regular);

    svg {
        width: 12px;
        height: 12px;
        color: var(--color-font-secondary);
    }
`

const Required = styled.span`
    color: var(--color-danger);
    font-size: var(--font-size-2xsmall);
`

const Optional = styled.span`
    color: var(--color-font-secondary);
    font-size: var(--font-size-2xsmall);
    font-weight: normal;
`

const PairwiseCard = styled.div`
    padding: 12px 14px;
    border-radius: 8px;
    border: 1px solid var(--color-label-border);
    background-color: var(--color-card-secondary-bg);
`

const PairwiseLabel = styled.label`
    display: flex;
    align-items: flex-start;
    gap: 12px;
    cursor: pointer;
    user-select: none;
`

const PairwiseCheckbox = styled.input`
    width: 18px;
    height: 18px;
    margin-top: 2px;
    accent-color: var(--color-primary-500);
    cursor: pointer;
    flex-shrink: 0;
`

const PairwiseText = styled.div`
    display: flex;
    flex-direction: column;
    gap: 4px;
`

const PairwiseTitle = styled.span`
    font-size: var(--font-size-small);
    font-weight: var(--font-weight-bold);
    color: var(--color-font-regular);
`

const PairwiseDesc = styled.span`
    font-size: var(--font-size-2xsmall);
    color: var(--color-font-secondary);
    line-height: 1.4;
`
