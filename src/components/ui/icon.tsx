import { cn } from '@/utils/cn';

import type { ComponentPropsWithoutRef } from 'react';

interface IconProps extends React.ImgHTMLAttributes<HTMLImageElement> {
    name: string;
    size?: number | `${number}px`;
}

function Icon({ name, size = 5, className, style, ...props }: IconProps) {
    const path = (name: string) => `/icons/${name}.svg`;
    const dimension =
        typeof size === 'number' ? `${size * 0.25}rem` : size;
    return (
        // eslint-disable-next-line @next/next/no-img-element
        <img
            {...props}
            alt={props.alt ?? ''}
            src={path(name)}
            style={{ width: dimension, height: dimension, ...style }}
            className={cn('shrink-0 select-none', className)}
        />
    );
}

interface IconButtonProps extends Omit<
    ComponentPropsWithoutRef<'button'>,
    'children'
> {
    name?: string;
    size?: number | `${number}px`;
    iconClassName?: string;
    children?: React.ReactNode;
    active?: boolean;
}

export function IconButton({
    name,
    size = 5,
    className,
    iconClassName,
    type = 'button',
    children,
    active,
    ...props
}: IconButtonProps) {
    return (
        <button
            {...props}
            type={type}
            className={cn(
                'clickable shrink-0 rounded-full p-2  hover:bg-surface-hover  [-webkit-user-drag:none]',
                className,
                active && 'bg-surface-hover'
            )}
        >
            {children ? (
                children
            ) : (
                <Icon name={name!} size={size} className={iconClassName} />
            )}
        </button>
    );
}
export default Icon;
