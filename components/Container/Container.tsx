import { cn } from "@/lib/utils";

export type ContainerProps = React.ComponentProps<"div">;

export function Container({ className, ...props }: ContainerProps) {
  return <div className={cn("px-4 md:px-16", className)} {...props} />;
}
