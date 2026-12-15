import { useState, useEffect } from "react";
import Image from "next/image";
import useEmblaCarousel from "embla-carousel-react";
import { ButtonLink } from "@/components";
import { cn } from "@/lib/utils";

import type { MenuItem } from "@/sanity/schemas";
import { urlForImage } from "@/sanity/utils";

type CarouselProps = { menuItems: MenuItem[] };

export function DessertsCarousel({ menuItems }: CarouselProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });
  const [scrollSnaps, setScrollSnaps] = useState<number[]>([]);
  const [activeSnap, setActiveSnap] = useState(0);

  function goToSlide(index: number) {
    if (emblaApi) emblaApi.scrollTo(index);
  }

  useEffect(() => {
    if (!emblaApi) return;
    setScrollSnaps(emblaApi.scrollSnapList());
    emblaApi.on("select", () => setActiveSnap(emblaApi.selectedScrollSnap()));
  }, [emblaApi]);

  if (menuItems.length === 0) return null;

  return (
    <div ref={emblaRef} className="overflow-hidden">
      <div className="flex h-auto flex-row">
        {menuItems.map((menuItem) => (
          <div
            key={menuItem._id}
            className="relative min-w-0 flex-[0_0_300px] pl-3 sm:flex-[0_0_1049px] sm:pl-12"
          >
            {menuItem.images[0]?.asset && (
              <div className="relative">
                <div className="h-[600px]">
                  <Image
                    src={urlForImage(menuItem.images[0].asset)
                      .height(600)
                      .url()}
                    alt={menuItem.images[0].alt}
                    style={{
                      objectFit: "cover",
                      objectPosition: "center",
                    }}
                    fill
                  />
                </div>
                <div className="absolute top-0 bottom-0 w-full bg-[rgba(0,0,0,.30)] px-6 py-10 sm:px-12 sm:py-16">
                  <div className="flex h-full w-full flex-col justify-between">
                    <div>
                      <h2 className="inline font-system text-[40px] leading-[1.33] font-bold text-white md:leading-[1.2]">
                        {menuItem.name}{" "}
                      </h2>
                      {menuItem.excerpt && (
                        <p className="text-[20px] text-white">
                          {menuItem.excerpt}
                        </p>
                      )}
                    </div>
                    <div>
                      <div className="block sm:flex">
                        {menuItem.slug && (
                          <div className="mr-0 sm:mr-4">
                            <ButtonLink href={`/menu/${menuItem.slug.current}`}>
                              ver más
                            </ButtonLink>
                          </div>
                        )}
                        <div className="mt-4 sm:mt-0">
                          <ButtonLink href="/menu" variant="transparent">
                            conoce todos los postres
                          </ButtonLink>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="mt-10">
        <div className="flex justify-center">
          <div className="flex">
            {scrollSnaps.map((_, index) => {
              const isCurrentSlide = index === activeSnap;
              return (
                <div
                  key={index}
                  className={cn(
                    "mr-4 h-[12px] w-[12px] cursor-pointer rounded-[50%]",
                    isCurrentSlide ? "bg-stone" : "bg-pebble"
                  )}
                  onClick={() => goToSlide(index)}
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
