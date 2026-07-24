import styles from './IconButton.module.scss';

export interface IconButtonProps {
    label: string;
    onClick: () => void;
    children: React.ReactNode;
    className: string;
    type?: 'button' | 'submit' | 'reset';
}

export const IconButton = ({
    label,
    onClick,
    children,
    type = 'button',
    className,
}: IconButtonProps) => (
    <button
        type={type}
        className={`${styles.iconButton} ${className}`}
        onClick={onClick}
        aria-label={label}
    >
        {children}
    </button>
);
