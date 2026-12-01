import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import type { ButtonHTMLAttributes } from "react";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 font-medium transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] disabled:opacity-40 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 active:scale-[0.98]",
  {
    variants: {
      variant: {
        primary: "bg-fg text-accent-fg hover:bg-accent",
        ghost: "bg-transparent text-fg border border-border hover:border-border-strong hover:bg-surface-2",
        subtle: "bg-surface-2 text-fg hover:bg-surface",
      },
      size: {
        md: "h-11 px-5 text-sm rounded-[12px]",
        lg: "h-12 px-6 text-[15px] rounded-[14px]",
        sm: "h-9 px-3 text-xs rounded-[10px]",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

type Props = ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof buttonVariants>;

export function Button({ className, variant, size, ...props }: Props) {
  return <button className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
