import { useState, useEffect } from "react";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import * as Collapsible from "@radix-ui/react-collapsible";
import { FaBars, FaTimes } from "react-icons/fa";
import { ButtonLink, type ButtonLinkProps, Container } from "@/components";
import { cn } from "@/lib/utils";

import logoWhite from "@/public/images/logo-white.png";
import logoBlack from "@/public/images/logo-black.png";

type HeaderVariant = "default" | "transparent";

export type HeaderProps = {
  variant?: HeaderVariant;
};

export function Header({ variant = "default" }: HeaderProps) {
  const [isSolid, setIsSolid] = useState(false);

  useEffect(() => {
    function onScroll() {
      setIsSolid(window.scrollY >= 1);
    }

    window.addEventListener("scroll", onScroll);

    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <div className="sticky top-0 right-0 left-0 z-99999">
      <DesktopHeader variant={variant} isSolid={isSolid} />
      <MobileHeader variant={variant} isSolid={isSolid} />
    </div>
  );
}

// ======== SubComponents ========

type DesktopHeaderProps = {
  variant: HeaderVariant;
  isSolid: boolean;
};

function DesktopHeader({ variant, isSolid }: DesktopHeaderProps) {
  const variantStyles =
    headerVariantsStyle[variant][isSolid ? "solid" : "base"];

  return (
    <div
      className={cn(
        "[transition:background_0.2s,box-shadow_0.2s]",
        variantStyles.backgroundClassName,
        isSolid ? "shadow-header" : "shadow-none"
      )}
    >
      <Container>
        <header className="hidden py-6 sm:block">
          <div className="flex items-center justify-between">
            <div>
              <Link href="/">
                <Image
                  src={variantStyles.logo}
                  width={90}
                  height={42}
                  alt="Benúla Logo"
                  priority
                />
              </Link>
            </div>
            <div className="hidden items-center sm:flex">
              <div
                className={cn("mr-6 hover:underline", variantStyles.textClassName)}
              >
                <Link href="/postre-del-mes">postre del mes</Link>
              </div>
              <ButtonLink
                href="/menu"
                variant={variantStyles.buttonLinkVariant}
              >
                conoce nuestro menú
              </ButtonLink>
            </div>
            <button
              type="button"
              className="relative block h-10 min-w-10 appearance-none items-center justify-center whitespace-nowrap rounded-md bg-transparent px-4 align-middle text-[1rem] font-semibold leading-[1.2] outline-2 outline-offset-2 outline-transparent transition-[background-color,border-color,color,fill,stroke,opacity,box-shadow,transform] duration-200 ease-[ease] select-none hover:bg-button-hover focus-visible:shadow-focus active:bg-button-active sm:hidden"
            >
              <FaBars
                className={cn(
                  "inline-block size-[1em] shrink-0 text-[24px] leading-[1em]",
                  variantStyles.textClassName
                )}
              />
            </button>
          </div>
        </header>
      </Container>
    </div>
  );
}

type MobileHeaderProps = {
  variant: HeaderVariant;
  isSolid: boolean;
};

function MobileHeader({ isSolid, variant }: MobileHeaderProps) {
  const [isOpen, setIsOpen] = useState(false);

  const variantStyles =
    headerVariantsStyle[variant][isOpen || isSolid ? "solid" : "base"];

  const MenuIcon = isOpen ? FaTimes : FaBars;

  return (
    <div
      className={cn(
        "relative [transition:background_0.2s,box-shadow_0.2s]",
        variantStyles.backgroundClassName,
        isSolid ? "shadow-header" : "shadow-none"
      )}
    >
      <Collapsible.Root open={isOpen} onOpenChange={setIsOpen}>
        <Container>
          <header className="block py-3 sm:hidden">
            <div className="flex items-center justify-between">
              <div className="relative h-[42px] w-[90px]">
                <Link href="/">
                  <Image
                    src={variantStyles.logo}
                    width={90}
                    height={42}
                    alt="Benúla Logo"
                    priority
                  />
                </Link>
              </div>
              <Collapsible.Trigger asChild>
                <button
                  type="button"
                  className="relative block h-10 min-w-10 appearance-none items-center justify-center whitespace-nowrap rounded-md bg-transparent px-4 align-middle text-[1rem] font-semibold leading-[1.2] outline-2 outline-offset-2 outline-transparent transition-[background-color,border-color,color,fill,stroke,opacity,box-shadow,transform] duration-200 ease-[ease] select-none hover:bg-cloud focus-visible:shadow-focus active:bg-cloud sm:hidden"
                >
                  <MenuIcon
                    className={cn(
                      "inline-block size-[1em] shrink-0 text-[24px] leading-[1em]",
                      variantStyles.textClassName
                    )}
                  />
                </button>
              </Collapsible.Trigger>
            </div>
          </header>
        </Container>
        <Collapsible.Content>
          <div className="absolute z-1 min-h-[calc(100vh-64px)] w-full bg-brand text-center text-[24px] font-semibold text-white shadow-header">
            <div className="flex min-h-[inherit] flex-col content-center justify-center">
              <div className="mb-6">
                <Link href="/">home</Link>
              </div>
              <div className="mb-6">
                <Link href="/menu">menú</Link>
              </div>
              <div>
                <Link href="/postre-del-mes">postre del mes</Link>
              </div>
            </div>
          </div>
        </Collapsible.Content>
      </Collapsible.Root>
    </div>
  );
}

// ======== Utils ========

type HeaderVariantStyleMap = {
  [Key in HeaderVariant]: {
    [P in "base" | "solid"]: {
      logo: StaticImageData;
      textClassName: string;
      buttonLinkVariant: ButtonLinkProps["variant"];
      backgroundClassName: string;
    };
  };
};

const headerVariantsStyle: HeaderVariantStyleMap = {
  default: {
    base: {
      logo: logoBlack,
      textClassName: "text-black",
      buttonLinkVariant: "primary",
      backgroundClassName: "bg-white",
    },
    solid: {
      logo: logoBlack,
      textClassName: "text-black",
      buttonLinkVariant: "primary",
      backgroundClassName: "bg-white",
    },
  },
  transparent: {
    base: {
      logo: logoWhite,
      textClassName: "text-white",
      buttonLinkVariant: "transparent",
      backgroundClassName: "bg-transparent",
    },
    solid: {
      logo: logoBlack,
      textClassName: "text-black",
      buttonLinkVariant: "primary",
      backgroundClassName: "bg-white",
    },
  },
};
