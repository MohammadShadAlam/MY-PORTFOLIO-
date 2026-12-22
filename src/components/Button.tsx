import type { ReactNode } from 'react';
import { cn } from '../utils/cn';
import { Icon } from './Icon';

interface ButtonProps {
  children: ReactNode;
  variant?: 'solid' | 'soft';
  href?: string;
  /** Opens in a new tab and says so. */
  external?: boolean;
  icon?: ReactNode;
  className?: string;
  onClick?: () => void;
}

/** A pin lying on its side: it stands proud of the page and sinks when pressed. */
export function Button({ children, variant = 'solid', href, external, icon, className, onClick }: ButtonProps) {
  const classes = cn('button', variant === 'soft' && 'button-soft', className);
  const content = (
    <>
      {icon}
      <span>{children}</span>
      {external && (
        <>
          <Icon name="external" className="button-icon" />
          <span className="sr-only">(opens in a new tab)</span>
        </>
      )}
    </>
  );

  if (!href) {
    return (
      <button type="button" className={classes} onClick={onClick}>
        {content}
      </button>
    );
  }

  return (
    <a href={href} className={classes} {...(external && { target: '_blank', rel: 'noopener noreferrer' })}>
      {content}
    </a>
  );
}
