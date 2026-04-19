import { cn } from "@/lib/utils";

interface DiamondIconProps {
  size?: number;
  className?: string;
}

export function DiamondIcon({ size = 14, className }: DiamondIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      className={cn(className)}
    >
      <path d="M12 2 3 10l9 12 9-12z" />
    </svg>
  );
}
