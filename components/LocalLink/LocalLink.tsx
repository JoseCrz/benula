/**
 * We could eventually remove this wrapper Component as it is doing nothing.
 */
import NextLink from "next/link";

export type LocalLinkProps = React.ComponentProps<typeof NextLink>;

export function LocalLink(props: LocalLinkProps) {
  return <NextLink {...props} />;
}
