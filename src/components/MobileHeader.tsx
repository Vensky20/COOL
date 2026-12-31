import Image from "next/image";
import Link from "next/link";

// Logo affiché uniquement sur téléphone (la barre latérale y est masquée).
export function MobileHeader() {
  return (
    <header className="mobile-header">
      <Link href="/" aria-label="COOL — retour à l’accueil">
        <Image src="/brand/cool-logo-light.png" alt="COOL" width={500} height={191} priority />
      </Link>
    </header>
  );
}
