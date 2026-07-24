import SuccessIcon from '@/assets/icons/success.svg?react';
import InfoIcon from '@/assets/icons/info.svg?react';
import ErrorIcon from '@/assets/icons/error.svg?react';
import WarningIcon from '@/assets/icons/warning.svg?react';
import styles from './InfoBar.module.scss';

export type InfoBarVariant = 'success' | 'info' | 'error' | 'warning';

export interface InfoBarProps {
    variant: InfoBarVariant;
    message: string;
    role: 'status' | 'alert';
}

const icons: Record<InfoBarVariant, React.FunctionComponent<React.SVGProps<SVGSVGElement>>> = {
    success: SuccessIcon,
    info: InfoIcon,
    error: ErrorIcon,
    warning: WarningIcon,
};

export const InfoBar = ({ variant, message, role }: InfoBarProps) => {
    const Icon = icons[variant];

    return (
        <div className={`${styles.infoBar} ${styles[variant]}`} role={role}>
            <Icon
                className={styles.icon}
                width={20}
                height={20}
                aria-hidden="true"
                focusable="false"
            />
            <span className={styles.message}>{message}</span>
        </div>
    );
};
