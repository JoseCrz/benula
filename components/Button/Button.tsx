import {
  Button as ThemeButton,
  type ButtonProps as ThemeButtonProps,
} from "@chakra-ui/react";

type ButtonProps = {
  variant?: "primary" | "secondary";
} & ThemeButtonProps;

export function Button({ variant = "primary", ...rest }: ButtonProps) {
  return (
    // @ts-expect-error TS2590 from Chakra 2.5.1's Button typings on TS 5 (fixed in Chakra 2.5.5).
    <ThemeButton
      // @ts-expect-error Same TS2590 as above, reported again on the first prop.
      backgroundColor="#81191A"
      color="white"
      fontWeight="bold"
      borderRadius="30px"
      px="34px"
      {...rest}
    />
  );
}
