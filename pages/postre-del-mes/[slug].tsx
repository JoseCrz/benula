import type { GetStaticPropsContext, InferGetStaticPropsType } from "next";
import Image from "next/image";
import { getImageDimensions } from "@sanity/asset-utils";
import {
  PortableText,
  type PortableTextProps,
  type PortableTextComponentProps,
} from "@portabletext/react";

import {
  Layout,
  LocalLink,
  Section,
  Container,
  type ContainerProps,
} from "@/components";
import { cn } from "@/lib/utils";

import { DessertBlogImage } from "@/sanity/schemas";
import { urlForImage } from "@/sanity/utils";
import { getAllDessertSlugs, getDessertBySlug } from "@/sanity/queries";

export async function getStaticPaths() {
  const slugs = await getAllDessertSlugs();

  return {
    paths: slugs.map((slug) => `/postre-del-mes/${slug}`),
    fallback: "blocking",
  };
}

export async function getStaticProps(
  context: GetStaticPropsContext<{ slug: string }>
) {
  const dessert = await getDessertBySlug(context.params?.slug || "");

  if (!dessert) return { notFound: true };

  return {
    props: {
      dessert,
    },
  };
}

type DessertDetailPageProps = InferGetStaticPropsType<typeof getStaticProps>;

export default function DessertDetail({ dessert }: DessertDetailPageProps) {
  return (
    <Layout title={`${dessert.name} | Benúla`}>
      <Section>
        <BlogContainer>
          <h1 className="font-system text-[42px] leading-[1.33] font-bold md:leading-[1.2]">
            {dessert.name}
          </h1>
        </BlogContainer>
        <Container className="mt-[60px]">
          <div className="relative h-[600px] w-full">
            <Image
              src={urlForImage(dessert.coverImage.asset).height(600).url()}
              alt={dessert.coverImage.alt}
              style={{
                objectFit: "cover",
                objectPosition: "center",
              }}
              priority
              fill
            />
          </div>
        </Container>
      </Section>
      <Section>
        <BlogContainer>
          <article>
            <PortableText
              value={dessert.blogPost}
              components={portableTextComponents}
            />
          </article>
          <div className="my-12 h-px w-full bg-[rgba(0,0,0,0.1)]" />
        </BlogContainer>
      </Section>
    </Layout>
  );
}

// ======== SubComponents ========

type BlogContainerProps = ContainerProps;

function BlogContainer({ className, ...props }: BlogContainerProps) {
  return (
    <Container className={cn("mx-auto max-w-[768px]", className)} {...props} />
  );
}

const portableTextComponents: PortableTextProps["components"] = {
  block: {
    h1: ({ children }) => (
      <h1 className="my-6 font-system text-[40px] leading-[1.33] font-bold md:leading-[1.2]">
        {children}
      </h1>
    ),
    h2: ({ children }) => (
      <h2 className="my-5 font-system text-[32px] leading-[1.33] font-bold md:leading-[1.2]">
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3 className="my-4 font-system text-[20px] leading-[1.33] font-bold md:leading-[1.2]">
        {children}
      </h3>
    ),
    blockquote: ({ children }) => (
      <blockquote className="my-5 border-l-2 border-brand pl-6 text-brand italic">
        {children}
      </blockquote>
    ),
    normal: ({ children }) => <p className="text-[16px]">{children}</p>,
  },
  marks: {
    link: ({ value, children }) => {
      const isLocalLink = value.href.startsWith("/");

      if (isLocalLink) {
        return (
          <LocalLink href={value.href} className="text-brand">
            {children}
          </LocalLink>
        );
      }
      return (
        <a
          href={value.href}
          target="_blank"
          rel="noopener noreferrer"
          className="cursor-pointer text-brand no-underline outline-2 outline-offset-2 outline-transparent transition-[background-color,border-color,color,fill,stroke,opacity,box-shadow,transform] duration-150 ease-out hover:underline focus-visible:shadow-focus"
        >
          {children}
        </a>
      );
    },
  },
  types: {
    image: PortableImage,
  },
};

function PortableImage({
  value: image,
}: PortableTextComponentProps<DessertBlogImage>) {
  const { width, height } = getImageDimensions(image);
  return (
    <figure className="my-12">
      <div className="relative" style={{ aspectRatio: `${width / height}` }}>
        <Image
          src={urlForImage(image.asset).width(768).url()}
          alt={image.alt || ""}
          style={{
            objectFit: "cover",
            objectPosition: "center",
          }}
          fill
        />
      </div>
      {image.caption && (
        <figcaption className="mt-4 border-l-2 border-brand pl-2 text-[14px]">
          {image.caption}
        </figcaption>
      )}
    </figure>
  );
}
