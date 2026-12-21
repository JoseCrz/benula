import Image from "next/image";
import Link from "next/link";
import { FaChevronRight } from "react-icons/fa";

import { Container, Highlight, Section } from "@/components";
import type { MenuItem, Dessert } from "@/sanity/schemas";
import { urlForImage } from "@/sanity/utils";

type FeaturedSectionProps = {
  gridItems: MenuItem[] | Dessert[];
};

export function FeaturedSection({ gridItems }: FeaturedSectionProps) {
  return (
    <Section className="bg-[linear-gradient(to_bottom,var(--color-snow),var(--color-sand))] py-24">
      <Container>
        <div className="flex flex-col justify-between sm:flex-row">
          <h2 className="font-system text-[42px] leading-[1.33] font-bold md:leading-[1.2]">
            brunch en <Highlight>benúla</Highlight>
          </h2>
          <p className="mt-4 mr-[48px] max-w-full text-[20px] sm:mt-0 sm:max-w-[565px]">
            disponible en horario de 9:30am a 3:00pm.
            <br />
            aquí te dejamos algunos platillos destacados
          </p>
        </div>
        <div className="mt-10 grid grid-cols-[1fr] gap-12 sm:mt-20 sm:grid-cols-[repeat(3,1fr)]">
          {gridItems.map((item) => {
            const itemImage =
              item._type === "dessert" ? item.coverImage : item.images[0];

            const itemHref =
              item._type === "dessert"
                ? `/postre-del-mes/${item.slug.current}`
                : `/menu/${item.slug?.current}`;

            if (!itemImage) return null;

            return (
              <div key={item._id}>
                <div className="relative h-[240px] w-full max-w-[405px]">
                  <Image
                    src={urlForImage(itemImage.asset)
                      .height(240)
                      .width(405)
                      .url()}
                    alt={itemImage.alt}
                    style={{
                      objectFit: "cover",
                      objectPosition: "center",
                    }}
                    fill
                  />
                </div>
                <h3 className="mt-8 font-system text-[24px] leading-[1.33] font-bold md:leading-[1.2]">
                  {item.name}
                </h3>
                <p className="mt-4 mb-8">{item.excerpt}</p>
                <Link href={itemHref}>
                  <div className="flex items-center hover:underline">
                    ver más{" "}
                    <FaChevronRight className="ml-2 inline-block size-[1em] shrink-0 leading-[1em]" />
                  </div>
                </Link>
              </div>
            );
          })}
        </div>
      </Container>
    </Section>
  );
}
