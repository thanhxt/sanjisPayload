'use client';

import Link from "next/link";
import type { ReactNode } from "react";
import { useLanguage } from "./contexts/language-context";
import { operator } from "@/lib/legal";

type Language = "de" | "en";

const linkClass = "text-yellow-400 hover:underline";

const text = {
    title: { de: "Impressum", en: "Legal Notice" },
    provider: { de: "Angaben gemäß § 5 DDG", en: "Information pursuant to § 5 DDG (German Digital Services Act)" },
    owner: { de: "Inhaber", en: "Owner" },
    contact: { de: "Kontakt", en: "Contact" },
    phone: { de: "Telefon", en: "Phone" },
    idTitle: { de: "Identifikationsnummern", en: "Identification numbers" },
    vatText: {
        de: "Umsatzsteuer-Identifikationsnummer gemäß § 27 a Umsatzsteuergesetz:",
        en: "VAT identification number pursuant to § 27a of the German VAT Act (UStG):",
    },
    businessIdText: {
        de: "Wirtschafts-Identifikationsnummer gemäß § 139c Abgabenordnung:",
        en: "Business identification number pursuant to § 139c of the German Fiscal Code (AO):",
    },
    disputeTitle: { de: "Verbraucherstreitbeilegung", en: "Consumer dispute resolution" },
    disputeText: {
        de: "Wir sind nicht bereit oder verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.",
        en: "We are neither willing nor obliged to take part in dispute resolution proceedings before a consumer arbitration board.",
    },
    privacyTitle: { de: "Datenschutz", en: "Privacy" },
    privacyText: {
        de: "Informationen zur Verarbeitung Ihrer Daten finden Sie in unserer",
        en: "For information on how we process your data, see our",
    },
    privacyLink: { de: "Datenschutzerklärung", en: "Privacy Policy" },
} satisfies Record<string, Record<Language, string>>;

function Section({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section className="mb-8">
            <h2 className="text-xl font-bold mb-3">{title}</h2>
            {children}
        </section>
    );
}

export function ImpressumContent({
    language,
    vatId = operator.vatId,
    businessId = operator.businessId,
}: {
    language: Language;
    vatId?: string;
    businessId?: string;
}) {
    return (
        <div className="bg-zinc-900 text-white py-16 min-h-screen">
            <div className="max-w-[900px] mx-auto px-4">
                <h1 className="text-center text-4xl mb-8 font-bold">{text.title[language]}</h1>

                <Section title={text.provider[language]}>
                    <address className="not-italic leading-relaxed">
                        <strong>{operator.businessName}</strong><br />
                        {text.owner[language]}: {operator.owner}<br />
                        {operator.street}<br />
                        {operator.postalCode} {operator.city}
                    </address>
                </Section>

                <Section title={text.contact[language]}>
                    <div>{text.phone[language]}: <a href={operator.phoneHref} className={linkClass}>{operator.phoneDisplay}</a></div>
                    <div>E-Mail: <a href={`mailto:${operator.email}`} className={linkClass}>{operator.email}</a></div>
                </Section>

                {(vatId || businessId) && (
                    <Section title={text.idTitle[language]}>
                        {vatId && <p>{text.vatText[language]} {vatId}</p>}
                        {businessId && <p>{text.businessIdText[language]} {businessId}</p>}
                    </Section>
                )}

                <Section title={text.disputeTitle[language]}>
                    <p>{text.disputeText[language]}</p>
                </Section>

                <Section title={text.privacyTitle[language]}>
                    <p>
                        {text.privacyText[language]}{" "}
                        <Link href="/datenschutz" className={linkClass}>{text.privacyLink[language]}</Link>.
                    </p>
                </Section>
            </div>
        </div>
    );
}

export default function Impressum() {
    const { language } = useLanguage();
    return <ImpressumContent language={language} />;
}
