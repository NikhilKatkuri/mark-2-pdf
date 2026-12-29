import { cn } from '@/utils/cn';

interface Props {
    type?: 'horizontal' | 'vertical';
    className?: string;
}

function Spacer({ type = 'vertical', className }: Props) {
    return (
        <div
            aria-hidden="true"
            className={cn(
                'shrink-0 rounded-full bg-fr-primary/20',
                type === 'horizontal' && 'h-px w-full my-1',
                type === 'vertical' && 'w-px h-full mx-1',
                className
            )}
        />
    );
}

export default Spacer;
