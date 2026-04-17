import {ReactNode} from 'react';

export type CustomButtonProps = {
    children: ReactNode;
    onPress?: () => void;
    color?: string;
    textColor?: string;
    border?: boolean;
}
export type BackgroundProps= {
    children: ReactNode;
}

export type CustomLoginButtonProps = {
    onPress?: () => void;
    disabled?: boolean;
    title?: string;
}
