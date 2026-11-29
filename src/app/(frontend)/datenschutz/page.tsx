import Datenschutz from "@/components/datenschutz";

export const metadata = {
  title: "Datenschutz | Sanji's – Steak, Grill & Bar München",
  description: "Datenschutzerklärung von Sanji's – Informationen zu Cookies, Hosting, Webanalyse, OpenTable, Google Maps, Stripe & Co.",
  alternates: {
    canonical: "https://sanjiskitchen.de/datenschutz",
  },
  openGraph: {
    title: "Datenschutz | Sanji's – Steak, Grill & Bar München",
    description: "Datenschutzerklärung von Sanji's – Informationen zu Cookies, Hosting, Webanalyse, OpenTable, Google Maps, Stripe & Co.",
    url: "https://sanjiskitchen.de/datenschutz",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Datenschutz | Sanji's – Steak, Grill & Bar München",
    description: "Datenschutzerklärung von Sanji's – Informationen zu Cookies, Hosting, Webanalyse, OpenTable, Google Maps, Stripe & Co.",
  },
};

export default function DatenschutzPage() {
    return (   
        <Datenschutz />    
    );
}