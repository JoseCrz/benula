import { useState, useEffect, useRef, forwardRef } from "react";
import { InferGetStaticPropsType } from "next";
import Link from "next/link";
import chunk from "lodash.chunk";
import * as Tabs from "@radix-ui/react-tabs";
import * as Accordion from "@radix-ui/react-accordion";
import { IoChevronDownCircleOutline } from "react-icons/io5";

import { getAllMenuCategories } from "@/sanity/queries";
import { Layout, Section, Container } from "@/components";
import { cn } from "@/lib/utils";

export async function getStaticProps() {
  const menuCategories = await getAllMenuCategories();

  return {
    props: {
      menuCategories,
    },
  };
}

type MenuPageProps = InferGetStaticPropsType<typeof getStaticProps>;

export default function Menu({ menuCategories }: MenuPageProps) {
  return (
    <Layout title="Menú | Benúla">
      <Section className="py-[18px]">
        <Container>
          <h1 className="font-system text-[42px] leading-[1.33] font-bold md:leading-[1.2]">
            nuestro menú
          </h1>
          <p className="mt-3 text-[18px]">
            todos nuestros alimentos y bebidas son preparados al momento
          </p>
          <DesktopMenu menuCategories={menuCategories} />
          <MobileMenu menuCategories={menuCategories} />
        </Container>
      </Section>
    </Layout>
  );
}

// ======== SubComponents ========

type MenuCategory = MenuPageProps["menuCategories"][number];

type DesktopMenuProps = {
  menuCategories: MenuCategory[];
};

function DesktopMenu({ menuCategories }: DesktopMenuProps) {
  const [currentValue, setCurrentValue] = useState(
    () => menuCategories[0].name
  );

  return (
    <div className="mt-12 hidden sm:block">
      <Tabs.Root value={currentValue} onValueChange={setCurrentValue}>
        <Tabs.List aria-label="menu">
          <div id="container-ref" className="relative items-center">
            <div id="wrapperBox" className="overflow-hidden">
              <div className="mb-[-12px] max-h-[75px] overflow-x-scroll overflow-y-hidden pb-[75px]">
                <div className="flex">
                  {menuCategories.map((category) => (
                    <TabButton
                      key={category._id}
                      value={category.name}
                      currentValue={currentValue}
                    >
                      {category.name}
                    </TabButton>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Tabs.List>
        <div className="h-[2px] w-full bg-[rgba(0,0,0,0.04)]" />
        {menuCategories.map((category) => (
          <TabPanel key={category._id} menuCategory={category} />
        ))}
      </Tabs.Root>
    </div>
  );
}

type TabsButtonProps = {
  currentValue: string;
} & Tabs.TabsTriggerProps;

function TabButton({
  currentValue,
  value,
  children,
  ...rest
}: TabsButtonProps) {
  const isActive = currentValue === value;

  const buttonRef = useRef<HTMLDivElement | null>(null);

  return (
    <div
      className="flex shrink-0 items-center"
      ref={buttonRef}
      onClick={() => {
        if (!buttonRef.current) return;

        buttonRef.current.scrollIntoView({
          behavior: "smooth",
          inline: "center",
          block: "nearest",
        });
      }}
    >
      <Tabs.Trigger asChild value={value} {...rest}>
        <button
          type="button"
          className={cn(
            "relative inline-flex h-auto min-w-10 appearance-none items-center justify-center whitespace-nowrap rounded-md bg-white px-6 py-3 align-middle text-[42px] font-semibold leading-[1.2] outline-2 outline-offset-2 outline-transparent transition-[background-color,border-color,color,fill,stroke,opacity,box-shadow,transform] duration-200 ease-[ease] select-none hover:bg-cloud focus-visible:shadow-focus",
            isActive ? "text-brand" : "text-[rgba(115,115,115,0.6)]"
          )}
        >
          {children}
        </button>
      </Tabs.Trigger>
      <div className="h-[28px] w-px bg-[rgba(151,151,151,0.2)]" />
    </div>
  );
}

type TabPanelProps = {
  menuCategory: MenuCategory;
};

function TabPanel({ menuCategory }: TabPanelProps) {
  const { isAvailable } = useAvailability(menuCategory);

  if (!menuCategory.categoryItems) return null;
  const chunkSize = Math.ceil(menuCategory.categoryItems.length / 2);
  const chunks = chunk(menuCategory.categoryItems, chunkSize);

  return (
    <Tabs.Content value={menuCategory.name}>
      {menuCategory.hasLimitedAvailability && (
        <div className="mt-3 rounded-[10px] bg-cloud p-1 text-center">
          <p className="text-[24px] font-bold text-brand-dark">
            {getAvailabilityText(menuCategory.availability)}
          </p>
        </div>
      )}
      <div className="pt-12">
        <div className="grid grid-cols-[1fr_1fr] gap-x-12">
          {chunks.map((chunk, index) => (
            <div
              key={menuCategory.name + index}
              className="grid grid-cols-[1fr] content-start gap-y-9"
            >
              {chunk.map((item) => (
                <div
                  key={item.name}
                  className="border-l border-l-[rgba(124,24,25,0.2)] px-6"
                >
                  <div className="flex items-baseline">
                    {!!item.price && (
                      <p
                        className={cn(
                          "mr-6 rounded-[4px] bg-cream p-[6px] text-[32px] font-bold",
                          !isAvailable && "text-unavailable"
                        )}
                      >
                        ${item.price}
                      </p>
                    )}
                    <p
                      className={cn(
                        "text-[32px] font-bold",
                        !isAvailable && "text-unavailable"
                      )}
                    >
                      {item._type === "dessert" && item.menuName
                        ? item.menuName
                        : item.name}
                    </p>
                  </div>
                  <p
                    className={cn(
                      "text-[20px]",
                      isAvailable ? "text-graphite" : "text-unavailable"
                    )}
                  >
                    {item.excerpt}
                  </p>
                  {item._type === "menuItem" &&
                    item.options &&
                    item.options.map((option, index) => (
                      <p
                        key={`${item.name}-option-${index}`}
                        className={cn(
                          "text-[24px]",
                          isAvailable ? "text-graphite" : "text-unavailable"
                        )}
                      >
                        ${option.optionPrice}{" "}
                        <span
                          className={cn(
                            "text-[20px]",
                            !isAvailable && "text-unavailable"
                          )}
                        >
                          {option.optionDescription}
                        </span>
                      </p>
                    ))}
                  <MenuItemLink menuItem={item} />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </Tabs.Content>
  );
}

type MobileMenuProps = {
  menuCategories: MenuCategory[];
};

function MobileMenu({ menuCategories }: MobileMenuProps) {
  return (
    <div className="mt-16 block sm:hidden">
      <Accordion.Root type="multiple" asChild>
        <div className="grid gap-y-[18px]">
          {menuCategories.map((category) => (
            <Accordion.Item key={category._id} value={category.name}>
              <AccordionTrigger value={category.name}>
                {category.name}
              </AccordionTrigger>
              <AccordionContent menuCategory={category} />
            </Accordion.Item>
          ))}
        </div>
      </Accordion.Root>
    </div>
  );
}

type AccordionTriggerProps = {
  value: string;
} & Accordion.AccordionTriggerProps;

const AccordionTrigger = forwardRef<HTMLButtonElement, AccordionTriggerProps>(
  ({ value, children, ...rest }, ref) => {
    return (
      <Accordion.Header>
        <Accordion.Trigger
          asChild
          ref={ref}
          {...rest}
          className="AccordionTrigger"
        >
          <button
            type="button"
            className="group relative flex h-auto w-full min-w-10 appearance-none content-center items-center justify-between whitespace-nowrap rounded-t-[2px] rounded-b-none border border-silver bg-transparent px-3 py-6 align-middle text-[24px] font-semibold leading-[1.2] text-brand-deep outline-2 outline-offset-2 outline-transparent transition-[background-color,border-color,color,fill,stroke,opacity,box-shadow,transform] duration-200 ease-[ease] select-none hover:bg-cloud focus-visible:shadow-focus active:bg-cloud"
          >
            {children}
            <IoChevronDownCircleOutline
              aria-hidden
              className="inline-block size-[1em] shrink-0 text-[24px] leading-[1em] text-brand-deep transition-transform duration-300 ease-[ease] group-data-[state=open]:rotate-180"
            />
          </button>
        </Accordion.Trigger>
      </Accordion.Header>
    );
  }
);

AccordionTrigger.displayName = "AccordionTrigger";

type AccordionContentProps = {
  menuCategory: MenuCategory;
} & Accordion.AccordionContentProps;

const AccordionContent = forwardRef<HTMLDivElement, AccordionContentProps>(
  ({ menuCategory, ...rest }, ref) => {
    const { isAvailable } = useAvailability(menuCategory);
    if (!menuCategory.categoryItems) return null;

    return (
      <Accordion.Content ref={ref} asChild {...rest}>
        <div className="overflow-hidden border border-t-0 border-silver px-4 py-3">
          {menuCategory.hasLimitedAvailability && (
            <div className="border-b border-line pb-5">
              <div className="mt-3 rounded-[10px] bg-cloud p-1 text-center">
                <p className="text-[16px] font-bold text-brand-dark">
                  {getAvailabilityText(menuCategory.availability)}
                </p>
              </div>
            </div>
          )}
          {menuCategory.categoryItems.map((item) => (
            <div key={item.name} className="border-b border-line pt-2 pb-5">
              <div className="flex items-baseline">
                {!!item.price && (
                  <p
                    className={cn(
                      "mr-3 rounded-[4px] bg-cream p-[4px] text-[18px] font-bold",
                      !isAvailable && "text-unavailable"
                    )}
                  >
                    ${item.price}
                  </p>
                )}
                <p
                  className={cn(
                    "text-[20px] font-bold",
                    !isAvailable && "text-unavailable"
                  )}
                >
                  {item.name}
                </p>
              </div>
              <p className={cn("mt-6", !isAvailable && "text-unavailable")}>
                {item.excerpt}
              </p>
              {item._type === "menuItem" &&
                item.options &&
                item.options.map((option, index) => (
                  <p
                    key={`${item.name}-option-${index}`}
                    className={cn(
                      "mt-1 text-[18px]",
                      isAvailable ? "text-graphite" : "text-unavailable"
                    )}
                  >
                    ${option.optionPrice}{" "}
                    <span className="text-[16px]">
                      {option.optionDescription}
                    </span>
                  </p>
                ))}
              <MenuItemLink menuItem={item} />
            </div>
          ))}
        </div>
      </Accordion.Content>
    );
  }
);

AccordionContent.displayName = "AccordionContent";

type MenuItemLinkProps = {
  menuItem: NonNullable<MenuCategory["categoryItems"]>[number];
};

function MenuItemLink({ menuItem }: MenuItemLinkProps) {
  if (!menuItem.slug) return null;

  switch (menuItem._type) {
    case "menuItem": {
      if (!menuItem.hasDetailPage) return null;
      return (
        <p className="mt-2 text-[16px] underline sm:text-[20px]">
          <Link href={`/menu/${menuItem.slug.current}`}>ver más</Link>
        </p>
      );
    }
    case "dessert": {
      return (
        <p className="mt-2 text-[16px] underline sm:text-[20px]">
          <Link href={`/postre-del-mes/${menuItem.slug.current}`}>ver más</Link>
        </p>
      );
    }
    default:
      return null;
  }
}

// ======== Utils ========

function useAvailability(menuCategory: MenuCategory) {
  const [isAvailable, setIsAvailable] = useState(true);
  useEffect(() => {
    setIsAvailable(getIsAvailable(menuCategory));
  }, [menuCategory]);

  return { isAvailable };
}

function getAvailabilityText(availability: MenuCategory["availability"]) {
  function getTimeString(time: number) {
    if (time <= 11) return `${time}am`;

    if (time === 12) return `${time}pm`;

    return `${time - 12}pm`;
  }

  return ` disponible de ${getTimeString(
    availability!.startTime
  )} a ${getTimeString(availability!.endTime)}`;
}

function getIsAvailable({
  hasLimitedAvailability,
  availability,
}: MenuCategory) {
  if (!hasLimitedAvailability || !availability) return true;

  const availabilityMap = createAvailabityMap(availability);
  const currentHour = new Date().getHours();
  return availabilityMap[currentHour] === "available";
}

function createAvailabityMap(
  availabitity: Exclude<MenuCategory["availability"], undefined>
) {
  const availabilityMap: Record<number, "available" | "unavailable"> = {};

  for (let i = 0; i < 24; i++) {
    availabilityMap[i] = "unavailable";
  }

  for (let i = availabitity.startTime; i < availabitity.endTime; i++) {
    availabilityMap[i] = "available";
  }

  return availabilityMap;
}
