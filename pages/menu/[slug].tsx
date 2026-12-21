import { useState, useEffect, useCallback } from "react";
import { GetStaticPropsContext, InferGetStaticPropsType } from "next";
import Link from "next/link";
import Image from "next/image";
import useEmblaCarousel from "embla-carousel-react";
import { BiArrowBack } from "react-icons/bi";

import { getAllMenuItemSlugs, getMenuItemBySlug } from "@/sanity/queries";
import { urlForImage } from "@/sanity/utils";
import { Container, Layout, Section } from "@/components";

export async function getStaticPaths() {
  const slugs = await getAllMenuItemSlugs();

  return {
    paths: slugs.map((slug) => `/menu/${slug}`),
    fallback: "blocking",
  };
}

export async function getStaticProps(
  context: GetStaticPropsContext<{ slug: string }>
) {
  const menuItem = await getMenuItemBySlug(context.params?.slug || "");

  if (!menuItem) return { notFound: true };

  return {
    props: {
      menuItem,
    },
  };
}

type MenuDetailPageProps = InferGetStaticPropsType<typeof getStaticProps>;

export default function MenuDetail({ menuItem }: MenuDetailPageProps) {
  return (
    <Layout title={`${menuItem.name} | Benúla`}>
      <Section className="bg-snow">
        <Container className="pt-[18px] pb-8">
          <Link href="/menu">
            <div className="flex items-center font-bold">
              <BiArrowBack className="mr-1 inline-block size-[1em] shrink-0 text-[20px] leading-[1em]" />
              <span className="underline">ir para atrás</span>
            </div>
          </Link>
          <div className="grid grid-cols-[1fr] gap-x-20 gap-y-6 sm:grid-cols-[1fr_1fr]">
            <div className="pr-0 sm:pr-10">
              <h1 className="font-system text-[42px] leading-[1.33] font-bold text-brand sm:text-[60px] md:leading-[1.2]">
                {menuItem.name}
              </h1>
              <div className="mt-6 flex items-center">
                <p className="text-[24px] font-bold text-brand">
                  ${menuItem.price}
                </p>
                <div className="mx-4 h-[40px] w-px bg-black" />
                <p className="rounded-[10px] bg-cream px-6 py-2 font-bold">
                  favorito de la casa
                </p>
              </div>
              <div className="mt-6 h-px w-full bg-[rgba(0,0,0,0.04)] sm:w-[95%]" />
              <div className="mt-6 rounded-[20px] bg-mist px-4 py-6">
                <p className="text-[20px]">{menuItem.description}</p>
              </div>
            </div>
            <div>
              <ImageGallery images={menuItem.images} />
            </div>
          </div>
        </Container>
      </Section>
    </Layout>
  );
}

// ======== SubComponents ========

type ImageGalleryProps = {
  images: MenuDetailPageProps["menuItem"]["images"];
};

function ImageGallery({ images }: ImageGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [emblaMainRef, emblaMainApi] = useEmblaCarousel();
  const [emblaThumbsRef, emblaThumbsApi] = useEmblaCarousel({
    containScroll: "keepSnaps",
    dragFree: true,
  });

  function onThumbnailClick(index: number) {
    if (!emblaMainApi || !emblaThumbsApi) return;

    if (emblaThumbsApi.clickAllowed()) emblaMainApi.scrollTo(index);
  }

  const onSelect = useCallback(() => {
    if (!emblaMainApi || !emblaThumbsApi) return;
    setSelectedIndex(emblaMainApi.selectedScrollSnap());
    emblaThumbsApi.scrollTo(emblaMainApi.selectedScrollSnap());
  }, [emblaMainApi, emblaThumbsApi]);

  useEffect(() => {
    if (!emblaMainApi) return;
    emblaMainApi.on("select", onSelect);
    emblaMainApi.on("reInit", onSelect);
  }, [emblaMainApi, onSelect]);

  return (
    <>
      <div ref={emblaMainRef} className="overflow-hidden">
        <div className="flex h-auto flex-row">
          {images.map((image, index) => {
            if (!image) return null;

            return (
              <div
                key={image._key}
                className="relative flex min-w-0 flex-[0_0_100%]"
              >
                <div className="relative w-full">
                  <div className="h-[500px]">
                    <Image
                      src={urlForImage(image).height(500).fit("clip").url()}
                      fill
                      alt={image.alt}
                      placeholder="blur"
                      blurDataURL={urlForImage(image)
                        .height(500)
                        .quality(10)
                        .blur(1000)
                        .fit("clip")
                        .url()}
                      style={{
                        objectFit: "cover",
                        objectPosition: "center",
                      }}
                      priority={index === 0}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div ref={emblaThumbsRef} className="mt-4 overflow-hidden">
        <div className="flex flex-row">
          {images.map((image, index) => {
            if (!image) return null;

            return (
              <div
                key={image._key}
                className="relative min-w-0 flex-[0_0_25%] pr-4"
              >
                <button
                  type="button"
                  className="relative m-0 block h-auto w-full min-w-10 cursor-pointer touch-manipulation appearance-none items-center justify-center whitespace-nowrap rounded-md border-0 bg-transparent p-0 align-middle text-[1rem] font-semibold leading-[1.2] no-underline outline-2 outline-offset-2 outline-transparent [transition:opacity_0.2s] select-none hover:bg-button-hover focus-visible:shadow-focus active:bg-button-active"
                  style={{ opacity: index === selectedIndex ? 1 : 0.5 }}
                  onClick={() => onThumbnailClick(index)}
                >
                  <div className="relative w-full">
                    <div className="h-[96px]">
                      <Image
                        src={urlForImage(image).height(96).fit("clip").url()}
                        fill
                        alt={image.alt}
                        placeholder="blur"
                        blurDataURL={urlForImage(image)
                          .height(96)
                          .quality(10)
                          .blur(1000)
                          .url()}
                        style={{
                          objectFit: "cover",
                          objectPosition: "center",
                        }}
                        priority
                      />
                    </div>
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
