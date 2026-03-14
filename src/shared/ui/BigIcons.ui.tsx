import type { CSSProperties } from 'react'

const IconBackgroundColor = {
    red: '#EF4444',
    green: '#10B981',
    gray: '#A1A1AA'
}

interface IconProps {
    bg?: keyof typeof IconBackgroundColor
    size?: number
    style?: CSSProperties
}

export const StopIcon = ({ bg = 'red', size = 128, style }: IconProps) => {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 128 128"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            style={style}
        >
            <circle cx="64" cy="64" r="64" fill={IconBackgroundColor[bg]} />
            <path d="M100.125 64.5L28 64.5" stroke="#F4F4F5" stroke-width="10" stroke-linecap="round" />
        </svg>
    )
}

export const QuestionIcon = ({ bg = 'gray', size = 128, style }: IconProps) => {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 128 128"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            style={style}
        >
            <circle cx="64" cy="64" r="64" fill={IconBackgroundColor[bg]} />
            <path
                d="M57.4006 79.9545V79.5369C57.447 75.1056 57.911 71.579 58.7926 68.9574C59.6742 66.3357 60.9271 64.2128 62.5511 62.5887C64.1752 60.9647 66.1241 59.4682 68.3977 58.0994C69.7666 57.2642 70.9962 56.2781 72.0866 55.1413C73.1771 53.9813 74.0355 52.6472 74.6619 51.1392C75.3116 49.6311 75.6364 47.9607 75.6364 46.1278C75.6364 43.8541 75.1027 41.8821 74.0355 40.2116C72.9683 38.5412 71.5414 37.2535 69.755 36.3487C67.9685 35.4439 65.9848 34.9914 63.804 34.9914C61.9015 34.9914 60.0687 35.3859 58.3054 36.1747C56.5421 36.9635 55.0689 38.2048 53.8857 39.8984C52.7024 41.5921 52.018 43.8077 51.8324 46.5454H43.0625C43.2481 42.6013 44.2689 39.2256 46.125 36.4183C48.0043 33.611 50.4751 31.4649 53.5376 29.9801C56.6233 28.4952 60.0455 27.7528 63.804 27.7528C67.8873 27.7528 71.437 28.5648 74.4531 30.1889C77.4924 31.8129 79.8357 34.0402 81.483 36.8707C83.1534 39.7012 83.9886 42.9261 83.9886 46.5454C83.9886 49.0975 83.5942 51.406 82.8054 53.4708C82.0398 55.5357 80.9261 57.3802 79.4645 59.0042C78.026 60.6283 76.286 62.0667 74.2443 63.3196C72.2027 64.5956 70.567 65.9413 69.3374 67.3565C68.1077 68.7485 67.2145 70.4074 66.6577 72.3331C66.1009 74.2587 65.7992 76.66 65.7528 79.5369V79.9545H57.4006ZM61.8551 100.557C60.1383 100.557 58.665 99.942 57.4354 98.7123C56.2057 97.4827 55.5909 96.0094 55.5909 94.2926C55.5909 92.5757 56.2057 91.1025 57.4354 89.8728C58.665 88.6432 60.1383 88.0284 61.8551 88.0284C63.572 88.0284 65.0452 88.6432 66.2749 89.8728C67.5045 91.1025 68.1193 92.5757 68.1193 94.2926C68.1193 95.4294 67.8293 96.4734 67.2493 97.4247C66.6925 98.3759 65.9384 99.1415 64.9872 99.7216C64.0592 100.278 63.0152 100.557 61.8551 100.557Z"
                fill="#F4F4F5"
            />
        </svg>
    )
}
export const SuccessIcon = ({ bg = 'green', size = 128, style }: IconProps) => {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 128 128"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            style={style}
        >
            <circle cx="64" cy="64" r="64" fill={IconBackgroundColor[bg]} />
            <path d="M30 63L54 89L98.5 38" stroke="white" stroke-width="10" stroke-linecap="round" />
        </svg>
    )
}
export const FailedIcon = ({ bg = 'red', size = 128, style }: IconProps) => {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 128 128"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            style={style}
        >
            <circle cx="64" cy="64" r="64" fill={IconBackgroundColor[bg]} />
            <path d="M38 39L89 90" stroke="#F4F4F5" stroke-width="10" stroke-linecap="round" />
            <path d="M89 39L38 90" stroke="#F4F4F5" stroke-width="10" stroke-linecap="round" />
        </svg>
    )
}

export const SwapIcon = ({ bg = 'gray', size = 128, style }: IconProps) => {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 128 128"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            style={style}
        >
            <circle cx="64" cy="64" r="64" fill={IconBackgroundColor[bg]} />
            <path
                d="M59.4998 36.5L33 51.7997L95 51.7997"
                stroke="#F4F4F5"
                stroke-width="8"
                stroke-linecap="round"
                stroke-linejoin="round"
            />
            <path
                d="M68 91.0885L95 75.5L33 75.5"
                stroke="#F4F4F5"
                stroke-width="8"
                stroke-linecap="round"
                stroke-linejoin="round"
            />
        </svg>
    )
}
