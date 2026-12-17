import {
  forwardRef,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "ghost";
type Size = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full transition-[background-color,color,transform] duration-200 ease-base active:scale-[0.97] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed select-none";

const variants: Record<Variant, string> = {
  primary: "bg-amber-strong text-card hover:bg-amber-deep",
  secondary:
    "bg-card text-ink border border-ink/10 hover:bg-paper-deep dark:bg-carddark dark:text-cream dark:border-cream/15 dark:hover:bg-herodark",
  ghost: "text-ink hover:bg-ink/5 dark:text-cream dark:hover:bg-cream/10",
};

const sizes: Record<Size, string> = {
  sm: "px-4 py-2 button-sm",
  md: "px-5 py-2.5 button-md",
  lg: "px-6 py-3 button-lg",
};

type CommonProps = {
  variant?: Variant;
  size?: Size;
  children: ReactNode;
  className?: string;
};

type AnchorProps = CommonProps &
  AnchorHTMLAttributes<HTMLAnchorElement> & { as: "a" };
type ButtonProps = CommonProps &
  ButtonHTMLAttributes<HTMLButtonElement> & { as?: "button" };

type Props = AnchorProps | ButtonProps;

export const Button = forwardRef<HTMLButtonElement | HTMLAnchorElement, Props>(
  function Button(props, ref) {
    const {
      variant = "primary",
      size = "md",
      className,
      children,
      ...rest
    } = props;
    const cls = cn(base, variants[variant], sizes[size], className);
    if (props.as === "a") {
      const { as: _as, ...anchorRest } = rest as AnchorProps;
      return (
        <a
          ref={ref as React.Ref<HTMLAnchorElement>}
          className={cls}
          {...anchorRest}
        >
          {children}
        </a>
      );
    }
    const { as: _as, ...btnRest } = rest as ButtonProps;
    return (
      <button
        ref={ref as React.Ref<HTMLButtonElement>}
        className={cls}
        {...btnRest}
      >
        {children}
      </button>
    );
  },
);
