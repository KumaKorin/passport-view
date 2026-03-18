import styled from '@emotion/styled'

// TODO：完成对这个组件的传参设计，使其能够适应不同的提示信息和样式需求，目前先做一个静态的版本，Tips 最好能够实现浮动效果，不占用父级布局空间

const TipsWidget = () => {
    return (
        <Wrapper>
            <Container>
                <span>TIPS</span>
                <p>这是一个提示组件，可以在这里放置一些重要的提示信息。</p>
            </Container>
        </Wrapper>
    )
}

export default TipsWidget

const Wrapper = styled.div`
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
`

const Container = styled.div`
    width: calc(100% - 64px);
    margin: 24px;
    min-height: 20px;

    display: flex;
    flex-direction: row;
    justify-content: left;
    align-items: center;

    padding: 16px;

    background-color: var(--color-tips-bg);
    border-radius: 8px;

    span {
        font-size: var(--font-size-medium);
        font-weight: var(--font-weight-bold);
        background: var(--color-gradient-primary);

        background-clip: text;
        -webkit-text-fill-color: transparent;
        color: transparent;
        margin-right: 16px;
    }

    p {
        margin: 0;
        color: var(--color-font-secondary);
    }
`
