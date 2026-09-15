import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 font-medium transition-[transform,background-color,box-shadow,opacity] duration-100 ease-out active:not-disabled:scale-[0.92] active:not-disabled:duration-75 hover:not-disabled:-translate-y-px disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-saffron",
  {
    variants: {
      variant: {
        primary:
          "bg-saffron text-saffron-fg shadow-card hover:brightness-105",
        peacock:
          "bg-peacock text-peacock-fg shadow-card hover:brightness-110",
        ghost:
          "bg-transparent text-ink hover:bg-ink/5",
        outline:
          "bg-paper text-ink shadow-card hover:shadow-lift",
        night:
          "bg-night text-paper shadow-card hover:brightness-110",
      },
      size: {
        md: "h-11 rounded-md px-5 text-sm",
        lg: "h-12 rounded-lg px-6 text-base",
        xl: "h-14 rounded-xl px-7 text-base",
        icon: "size-11 rounded-md",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

type Props = ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  };

export function Button({ className, variant, size, asChild, ...props }: Props) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp className={cn(buttonVariants({ variant, size }), className)} {...props} />
  );
}
