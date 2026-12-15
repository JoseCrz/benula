import Link from "next/link";
import Image from "next/image";
import { FaWhatsapp, FaTiktok, FaFacebook, FaInstagram } from "react-icons/fa";
import { Container, Section } from "@/components";

import logoBlack from "@/public/images/logo-black.png";

export function Footer() {
  return (
    <Section className="py-20">
      <Container>
        <footer>
          <div className="flex flex-col items-center sm:flex-row sm:justify-between">
            <div>
              <Link href="/">
                <Image
                  src={logoBlack}
                  width={90}
                  height={42}
                  alt="Benúla Logo"
                />
              </Link>
            </div>
            <div className="mt-8 sm:mt-0">
              <nav>
                <ul className="m-0 flex list-none p-0 text-[14px] sm:text-[16px]">
                  <li className="mr-8 hover:text-brand">
                    <Link href="/">
                      <strong>home</strong>
                    </Link>
                  </li>
                  <li className="mr-8 hover:text-brand">
                    <Link href="/menu">
                      <strong>carta de alimentos</strong>
                    </Link>
                  </li>
                  <li className="hover:text-brand">
                    <Link href="/postre-del-mes">
                      <strong>postre del mes</strong>
                    </Link>
                  </li>
                </ul>
              </nav>
            </div>
            <div className="mt-8 sm:mt-0">
              <div className="flex">
                <Link
                  href="https://wa.me/5212282367656"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <FaWhatsapp className="mr-3 inline-block size-[1em] shrink-0 text-[24px] leading-[1em] hover:text-brand" />
                </Link>
                <Link
                  href="https://www.tiktok.com/@bbenulapostreria"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <FaTiktok className="mr-3 inline-block size-[1em] shrink-0 text-[24px] leading-[1em] hover:text-brand" />
                </Link>
                <Link
                  href="https://www.facebook.com/benula.bu"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <FaFacebook className="mr-3 inline-block size-[1em] shrink-0 text-[24px] leading-[1em] hover:text-brand" />
                </Link>
                <Link
                  href="https://www.instagram.com/benulapostreria/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <FaInstagram className="mr-3 inline-block size-[1em] shrink-0 text-[24px] leading-[1em] hover:text-brand" />
                </Link>
              </div>
            </div>
          </div>
          <div className="mt-20 h-px bg-smoke" />
          <div className="flex justify-center">
            <div className="-mx-2 mt-8 rounded-[8px] bg-smoke px-4 py-2 sm:mx-0 sm:px-6">
              <div className="flex items-center">
                <p className="mr-2 text-[14px] sm:mr-3 sm:text-[16px]">
                  <strong>reservaciones de 10 am a 5 pm</strong>
                </p>

                <div className="mr-3">
                  <Link
                    href="https://www.instagram.com/benulapostreria/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <div className="flex h-[48px] w-[48px] items-center justify-center rounded-[50%] bg-white hover:text-brand sm:h-[60px] sm:w-[60px]">
                      <FaInstagram className="inline-block size-[1em] shrink-0 text-[24px] leading-[1em] sm:text-[35px]" />
                    </div>
                  </Link>
                </div>
                <div>
                  <Link
                    href={`https://wa.me/5212282367656?text=${encodeURIComponent(
                      "Hola! Quisiera hacer una reservación."
                    )}`}
                  >
                    <div className="flex h-[48px] w-[48px] items-center justify-center rounded-[50%] bg-white hover:text-brand sm:h-[60px] sm:w-[60px]">
                      <FaWhatsapp className="inline-block size-[1em] shrink-0 text-[24px] leading-[1em] sm:text-[35px]" />
                    </div>
                  </Link>
                </div>
              </div>
            </div>
          </div>
          <p className="mt-8 text-center text-[12px] sm:text-[16px]">
            {new Date().getFullYear()} Benúla. Todos los derechos reservados
          </p>
          <p className="mt-2 text-center text-[12px]">
            diseñado por{" "}
            <a
              href="https://www.instagram.com/memopoblete/"
              target="_blank"
              rel="noopener noreferrer"
              className="cursor-pointer text-inherit no-underline outline-2 outline-offset-2 outline-transparent transition-[background-color,border-color,color,fill,stroke,opacity,box-shadow,transform] duration-150 ease-out hover:underline focus-visible:shadow-focus"
            >
              memo poblete
            </a>{" "}
            y desarrollado por{" "}
            <a
              href="https://www.instagram.com/josecueram/"
              target="_blank"
              rel="noopener noreferrer"
              className="cursor-pointer text-inherit no-underline outline-2 outline-offset-2 outline-transparent transition-[background-color,border-color,color,fill,stroke,opacity,box-shadow,transform] duration-150 ease-out hover:underline focus-visible:shadow-focus"
            >
              josé cuevas
            </a>
          </p>
        </footer>
      </Container>
    </Section>
  );
}
