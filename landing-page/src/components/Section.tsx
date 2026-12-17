import { type ReactNode } from 'react';
import { cn } from '@/lib/cn';

type Props = {
  id?: string;
  title?: ReactNode;
  intro?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
  centered?: boolean;
};

/** One container width for the whole site: 72rem, gutters grow past it. */
export default function Section({ id, title, intro, children, className, bodyClassName, centered }: Props) {
  return (
    <section id={id} className={cn('mx-auto w-full max-w-6xl scroll-mt-24 px-5 py-20 sm:px-8 sm:py-28', className)}>
      {(title || intro) && (
        <header className={cn('mb-12 max-w-3xl', centered && 'mx-auto text-center')}>
          {title && <h2 className="heading-2 text-ink dark:text-cream">{title}</h2>}
          {intro && <p className="title-1 mt-5 max-w-2xl text-ink-mid dark:text-cream-mid">{intro}</p>}
        </header>
      )}
      <div className={bodyClassName}>{children}</div>
    </section>
  );
}
