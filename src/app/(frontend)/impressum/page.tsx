import Impressum from "@/components/impressum";

const title = "Impressum | Sanji's – Steak, Grill & Bar München";
const description = "Impressum von Sanji's – Anbieterkennzeichnung gemäß § 5 DDG, Kontakt und Verbraucherstreitbeilegung.";

export const metadata = {
  title,
  description,
  alternates: {
    canonical: "https://sanjiskitchen.de/impressum",
  },
  openGraph: {
    title,
    description,
    url: "https://sanjiskitchen.de/impressum",
  },
};

export default function ImpressumPage() {
    return (
        <Impressum />
    );
}
