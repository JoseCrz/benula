import { cn } from "@/lib/utils";
import { LocalLink, type LocalLinkProps } from "../LocalLink";

type ButtonLinkVariant = "primary" | "transparent" | "black" | "white";

export type ButtonLinkProps = {
  variant?: ButtonLinkVariant;
  href: LocalLinkProps["href"];
  children: React.ReactNode;
};

export function ButtonLink({
  variant = "primary",
  href,
  children,
}: ButtonLinkProps) {
  return (
    <LocalLink
      href={href}
      className={cn(
        "inline-block rounded-[30px] border border-solid px-[34px] py-2 text-[12px] font-bold sm:text-[14px]",
        variantClassNames[variant]
      )}
    >
      {children}
    </LocalLink>
  );
}

// ======== Utils ========

const variantClassNames: Record<ButtonLinkVariant, string> = {
  primary:
    "border-brand bg-brand text-white hover:border-brand-bright hover:bg-brand-bright",
  transparent:
    "border-white bg-transparent text-white hover:border-white hover:bg-white hover:text-brand",
  black:
    "border-ink bg-transparent text-ink hover:border-brand hover:text-brand",
  white:
    "border-white bg-white text-brand hover:border-brand-bright hover:text-brand-bright hover:no-underline",
};
