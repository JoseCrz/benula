import { useState } from "react";
import Image from "next/image";
import type { InferGetStaticPropsType } from "next";
import { ButtonLink, Container, Layout, Section } from "@/components";

import { getDateString, urlForImage } from "@/sanity/utils";
import { getAllDeserts } from "@/sanity/queries";

const DESSERTS_PER_PAGE = 4;

export async function getStaticProps() {
  const allDesserts = await getAllDeserts();
  return {
    props: {
      allDesserts,
    },
  };
}

type DessertOfTheMonthPageProps = InferGetStaticPropsType<
  typeof getStaticProps
>;

export default function DesertOfTheMonth({
  allDesserts,
}: DessertOfTheMonthPageProps) {
  const [firstDessert, ...restOfDesserts] = allDesserts;

  const [visibleAmount, setVisibleAmount] = useState(DESSERTS_PER_PAGE);

  const visibileDesserts = restOfDesserts.slice(0, visibleAmount);

  const hasMoreDesserts = restOfDesserts.length > visibleAmount;

  return (
    <Layout title="Postre del mes | Benúla">
      <Section className="pt-16 pb-16 sm:pt-[18px] sm:pb-12">
        <Container>
          <h1 className="font-system text-[42px] leading-[1.33] font-bold md:leading-[1.2]">
            postre del mes
          </h1>
          <p className="mt-4 text-[18px]">
            cada mes tendremos un chef o cocinero invitado para preparar
            &quot;el postre del mes&quot; que estará disponible en nuestra carta
            durante 30 días.
          </p>
          <div className="mt-10 flex flex-col items-center sm:mt-12 sm:flex-row">
            <div className="relative h-[320px] w-full sm:h-[510px] sm:w-[656px]">
              <Image
                src={urlForImage(firstDessert.coverImage.asset)
                  .width(656)
                  .height(510)
                  .url()}
                alt={firstDessert.coverImage.alt}
                style={{
                  objectFit: "cover",
                  objectPosition: "center",
                }}
                priority
                fill
              />
            </div>
            <div className="mt-10 ml-0 max-w-full sm:mt-0 sm:ml-12 sm:max-w-[411px]">
              <p className="text-[14px]">
                <strong>{getDateString(firstDessert.date)}</strong>
              </p>
              <h2 className="mt-2 font-system text-[32px] leading-[1.33] font-bold md:leading-[1.2]">
                {firstDessert.name}
              </h2>
              <p className="mt-2">{firstDessert.excerpt}</p>
              <div className="mt-4 block sm:mt-6 sm:flex">
                <div className="mr-0 sm:mr-6">
                  <ButtonLink
                    href={`/postre-del-mes/${firstDessert.slug.current}`}
                  >
                    ver más
                  </ButtonLink>
                </div>
                <div className="mt-4 sm:mt-0">
                  <ButtonLink href="/" variant="black">
                    conoce todos los postres
                  </ButtonLink>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </Section>
      <Section className="bg-snow py-12">
        <Container>
          <div className="grid grid-cols-[1fr] gap-x-12 gap-y-[61px] sm:grid-cols-[repeat(2,1fr)]">
            {visibileDesserts.map((dessert) => (
              <div
                key={dessert._id}
                className="border-b border-divider pb-10 sm:border-b-0 sm:pb-0"
              >
                <div className="relative h-[400px] w-full">
                  <Image
                    src={urlForImage(dessert.coverImage.asset)
                      .height(400)
                      .url()}
                    alt={dessert.coverImage.alt}
                    style={{ objectFit: "cover", objectPosition: "center" }}
                    fill
                  />
                </div>
                <p className="mt-6 text-[14px] font-bold">
                  {getDateString(dessert.date)}
                </p>
                <h3 className="mt-2 font-system text-[24px] leading-[1.33] font-bold md:leading-[1.2]">
                  {dessert.name}
                </h3>
                <p className="mt-2">{dessert.excerpt}</p>
                <div className="mt-6">
                  <ButtonLink href={`/postre-del-mes/${dessert.slug.current}`}>
                    ver más
                  </ButtonLink>
                </div>
              </div>
            ))}
          </div>
          {hasMoreDesserts && (
            <div className="mt-20 flex justify-center">
              <button
                type="button"
                className="relative inline-flex h-10 min-w-10 appearance-none items-center justify-center whitespace-nowrap rounded-md bg-transparent px-4 align-middle text-[1rem] font-semibold leading-[1.2] outline-2 outline-offset-2 outline-transparent transition-[background-color,border-color,color,fill,stroke,opacity,box-shadow,transform] duration-200 ease-[ease] select-none hover:bg-button-hover focus-visible:shadow-focus active:bg-button-active"
                onClick={() =>
                  setVisibleAmount(
                    (prevAmount) => prevAmount + DESSERTS_PER_PAGE
                  )
                }
              >
                cargar más...
              </button>
            </div>
          )}
        </Container>
      </Section>
    </Layout>
  );
}
