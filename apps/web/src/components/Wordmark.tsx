import Image from "next/image";
import logoMark from "../../public/logo-mark.png";

/** The "C" app icon next to the Consense name — used everywhere the brand
 *  identifies itself as a standalone unit (nav, footer, auth pages). */
export function Wordmark({ size = 20, className = "" }: { size?: number; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      <Image
        src={logoMark}
        alt=""
        width={size}
        height={size}
        className="rounded-[6px]"
        priority
      />
      Consense
    </span>
  );
}
