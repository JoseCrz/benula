import { InferGetStaticPropsType } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ButtonLink,
  DessertsCarousel,
  Container,
  Highlight,
  Section,
  Layout,
} from "@/components";
import { FeaturedSection } from "@/sections";

import coffeeMethodsImage from "@/public/images/coffee-methods.jpeg";
import aboutUsImage from "@/public/images/about-us.jpg";

import {
  getLatestDessert,
  getMenuItemsInCarousel,
  getAllStaffMembers,
  getFeaturedMenuItems,
} from "@/sanity/queries";
import { urlForImage } from "@/sanity/utils";

export async function getStaticProps() {
  const [latestDessert, menuItemsInCarousel, menuItemsFeatured, staffMembers] =
    await Promise.all([
      getLatestDessert(),
      getMenuItemsInCarousel(),
      getFeaturedMenuItems(),
      getAllStaffMembers(),
    ]);

  return {
    props: {
      latestDessert,
      menuItemsInCarousel,
      menuItemsFeatured,
      staffMembers,
    },
  };
}

type HomePageProps = InferGetStaticPropsType<typeof getStaticProps>;

export default function Home({
  latestDessert,
  staffMembers,
  menuItemsInCarousel,
  menuItemsFeatured,
}: HomePageProps) {
  console.log("Trigger Redeploy");
  return (
    <Layout title="Benúla" headerVariant="transparent">
      <Section className="mt-[-66px] sm:mt-[-90px]">
        <div className="relative h-auto min-h-[100vh] w-full sm:h-[865px] sm:min-h-[auto]">
          <Image
            src={urlForImage(latestDessert.coverImage.asset).height(865).url()}
            alt={latestDessert.coverImage.alt}
            priority
            style={{
              objectFit: "cover",
              objectPosition: "center",
            }}
            fill
          />
          <div className="absolute top-0 flex min-h-[100vh] w-full flex-col items-center justify-center bg-[rgba(0,0,0,.35)] py-0 sm:block sm:min-h-full sm:py-[200px]">
            <Container>
              <div className="max-w-full sm:max-w-[45%]">
                <h1 className="font-system text-[42px] leading-[1.33] font-bold text-white sm:text-[56px] md:leading-[1.2]">
                  {latestDessert.name}
                </h1>
                <p className="mt-6 text-[16px] text-white sm:text-[1.25rem]">
                  {latestDessert.excerpt}
                </p>
                <div className="mt-10 block sm:flex">
                  <div className="mr-0 sm:mr-4">
                    <ButtonLink
                      href={`/postre-del-mes/${latestDessert.slug.current}`}
                    >
                      ver más
                    </ButtonLink>
                  </div>
                  <div className="mt-4 sm:mt-0">
                    <ButtonLink href="/postre-del-mes" variant="transparent">
                      conoce todos los postres
                    </ButtonLink>
                  </div>
                </div>
              </div>
            </Container>
          </div>
        </div>
      </Section>
      <Section className="relative bg-[url(/images/wave.svg)] bg-bottom bg-no-repeat pt-[200px] pb-[200px] text-center sm:pt-16 sm:pb-[157px]">
        <Container>
          <h2 className="mt-4 font-system text-[42px] leading-[1.33] font-bold sm:text-[40px] md:leading-[1.2]">
            conoce nuestro <Highlight>menú</Highlight>
          </h2>
          <p className="mt-4">barra de especialidad y cocina contemporánea</p>
          <div className="mt-6">
            <ButtonLink href="/menu">ver más</ButtonLink>
          </div>
        </Container>
      </Section>
      <Section className="bg-snow pb-12">
        <DessertsCarousel menuItems={menuItemsInCarousel} />
      </Section>
      <FeaturedSection gridItems={menuItemsFeatured} />
      <Section className="relative h-[607px] w-full sm:h-[378px]">
        <Image
          src={coffeeMethodsImage}
          alt="una repisa con distintos dispositivimos para preparar café como: V60, Chemex, Aeropress, Prensa Frances y más."
          placeholder="blur"
          style={{
            objectFit: "cover",
            objectPosition: "center",
          }}
          fill
        />
        <div className="absolute top-0 bottom-0 w-full bg-[rgba(0,0,0,0.4)] pb-[112px] sm:pb-0">
          <Container className="h-full">
            <div className="flex h-full flex-col justify-end sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-system text-[42px] leading-[1.33] font-bold text-white sm:text-[80px] md:leading-[1.2]">
                  métodos de extracción
                </h2>
                <p className="mt-3 text-[16px] text-white sm:text-[20px]">
                  lo que más nos gusta hacer
                </p>
              </div>
              <div className="mt-6 sm:mt-0">
                <ButtonLink href="/menu" variant="white">
                  conócelos todos aquí
                </ButtonLink>
              </div>
            </div>
          </Container>
        </div>
      </Section>
      <Section className="py-12 sm:py-24">
        <Container>
          <h2 className="font-system text-[42px] leading-[1.33] font-bold md:leading-[1.2]">
            el equipo <Highlight>benúla</Highlight>
          </h2>
          <p className="mt-3 sm:mt-4">conoce a todos nuestros colaboradores</p>
          <div className="mt-10 grid grid-cols-[1fr] gap-16 sm:mt-12 sm:grid-cols-[repeat(2,1fr)]">
            {staffMembers.map((member) => (
              <div key={member._id}>
                <div className="relative h-[405px] w-full">
                  <Image
                    src={urlForImage(member.image).height(405).url()}
                    alt={member.image.alt}
                    style={{
                      objectFit: "cover",
                      objectPosition: "center",
                    }}
                    fill
                  />
                </div>
                <div className="text-center">
                  <h3 className="mt-6 font-system text-[42px] leading-[1.33] font-bold text-brand underline md:leading-[1.2]">
                    {member.name}
                  </h3>
                  <div className="mt-3 inline-block rounded-[10px] bg-cream px-9 py-2">
                    <p>
                      <strong>{member.role}</strong>
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </Section>
      <Section className="bg-brand pt-20 pb-0 sm:pt-24 sm:pb-24">
        <Container>
          <div className="bg-brand">
            <div className="grid grid-cols-[1fr] gap-20 sm:grid-cols-[1fr_2fr] sm:gap-0">
              <div className="flex flex-col items-center justify-center self-center text-white">
                <p className="text-[36px]">
                  <strong>ubicación</strong>
                </p>
                <p className="mt-4 inline-block rounded-[20px] bg-white px-3 py-1 text-brand">
                  <strong>diego leño #20 xalapa, veracruz</strong>
                </p>
                <p className="mt-3 underline">
                  <Link
                    href="https://www.google.com/maps/place/Benula+postreria/@19.5258909,-96.9195729,17z/data=!3m1!4b1!4m6!3m5!1s0x85db33a22d046007:0xbb180ed687ebbfae!8m2!3d19.5258909!4d-96.916998!16s%2Fg%2F11pckyrjmp"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    llega con google maps
                  </Link>
                </p>
                <p className="mt-8 text-[20px]">
                  <strong>horarios</strong>
                </p>
                <p className="mt-3">
                  lun 9:30 am - 9:00 pm
                  <br />
                  mar 9:30 am - 9:00 pm
                  <br />
                  mié cerrado
                  <br />
                  jue 9:30 am - 9:00 pm
                  <br />
                  vie 9:30 am - 9:00 pm
                  <br />
                  sáb 9:30 am - 9:00 pm
                  <br />
                  dom 10:00 am - 8:00 pm
                </p>
              </div>
              <div className="-mx-4 sm:mx-0">
                <Image
                  src={aboutUsImage}
                  alt="Una chica caminando afuera de benúla"
                  placeholder="blur"
                />
              </div>
            </div>
          </div>
        </Container>
      </Section>
    </Layout>
  );
}
