import { ButtonLink, Container, Layout, Section } from "@/components";

export default function Custom404() {
  return (
    <Layout title="No encontrado | benúla">
      <Section className="py-[64px] sm:py-[128px]">
        <Container>
          <div className="flex w-full flex-col justify-center text-center">
            <h1 className="font-system text-[42px] leading-[1.33] font-bold sm:text-[56px] md:leading-[1.2]">
              no encontramos lo que estabas buscando.
            </h1>
            <p className="mt-[32px] text-[24px]">te recomendamos:</p>
            <div className="mt-[16px] flex w-full justify-center">
              <div className="mr-[8px]">
                <ButtonLink href="/menu">conocer nuestro menú</ButtonLink>
              </div>
              <ButtonLink href="/" variant="black">
                ir al inicio
              </ButtonLink>
            </div>
          </div>
        </Container>
      </Section>
    </Layout>
  );
}
