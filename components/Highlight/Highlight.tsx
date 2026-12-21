import { cn } from "@/lib/utils";

type HighlightProps = React.ComponentProps<"span">;

export function Highlight({ className, ...props }: HighlightProps) {
  return <span className={cn("text-brand", className)} {...props} />;
}
