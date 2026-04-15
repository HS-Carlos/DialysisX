import {ReactNode} from 'react';

export type CustomButtonProps = {
    children: ReactNode;
    onPress?: () => void;
    color?: string;
    textColor?: string;
    border?: boolean;
}