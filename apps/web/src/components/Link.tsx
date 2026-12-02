import type { ReactNode } from 'react';

/** Plain anchor styled as a link; hash routing needs no router. */
export function Link({
  to,
  children,
  className,
}: {
  to: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <a href={to} className={className}>
      {children}
    </a>
  );
}
