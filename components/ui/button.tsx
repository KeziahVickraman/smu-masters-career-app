"use client";

import Link from "next/link";
import type { ComponentProps } from "react";

type ButtonVariant = "primary" | "secondary" | "gold" | "inverse" | "danger";
type ButtonSize = "default" | "compact" | "hero";

type ButtonBaseProps = {
  children: React.ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
};

type ButtonAsButton = ButtonBaseProps & {
  href?: undefined;
  type?: "button" | "submit" | "reset";
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  disabled?: boolean;
};

type ButtonAsLink = ButtonBaseProps &
  Omit<ComponentProps<typeof Link>, "className" | "children">;

export type ButtonProps = ButtonAsButton | ButtonAsLink;

const sizeClasses: Record<ButtonSize, string> = {
  default: "h-9 px-4 text-sm [@media(pointer:coarse)]:min-h-11",
  compact: "h-8 px-3 text-[0.8125rem] [@media(pointer:coarse)]:min-h-11",
  hero: "h-11 px-6 text-[0.9375rem]",
};

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-primary text-white hover:bg-primary-hover border border-primary",
  secondary:
    "bg-surface text-primary border border-primary hover:bg-primary hover:text-white",
  // SMU gold call-to-action. Use once per view, for the step that matters most.
  gold: "bg-gold text-white border border-gold hover:bg-gold-dark hover:border-gold-dark",
  // For navy backgrounds (header, hero).
  inverse:
    "bg-transparent text-white border border-white/60 hover:bg-white hover:text-primary focus-visible:outline-white",
  danger:
    "bg-surface text-accent border border-accent hover:bg-accent hover:text-white",
};

const disabledClasses = "disabled:cursor-not-allowed disabled:opacity-50";

function buttonClasses(
  variant: ButtonVariant,
  size: ButtonSize,
  className: string,
) {
  return `inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-md font-sans font-semibold transition-colors duration-150 ease-in-out ${disabledClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${className}`;
}

export function Button({
  children,
  variant = "primary",
  size = "default",
  className = "",
  ...props
}: ButtonProps) {
  const classes = buttonClasses(variant, size, className);

  if ("href" in props && props.href) {
    const { href, ...linkProps } = props;
    return (
      <Link href={href} className={classes} {...linkProps}>
        {children}
      </Link>
    );
  }

  const { type = "button", onClick, disabled } = props as ButtonAsButton;

  return (
    <button type={type} onClick={onClick} disabled={disabled} className={classes}>
      {children}
    </button>
  );
}
