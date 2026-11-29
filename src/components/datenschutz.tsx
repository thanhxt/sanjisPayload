'use client';

import type { ReactNode } from "react";
import { useLanguage } from "./contexts/language-context";
import { POLICY_VERSION } from "./cookie-consent/cookieconsent-config";
import { operator, privacyPolicyUpdated, supervisoryAuthority } from "@/lib/legal";

type Language = "de" | "en";

const linkClass = "text-yellow-400 hover:underline break-words";

function Section({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section className="mb-10">
            <h2 className="text-xl font-bold mb-3">{title}</h2>
            {children}
        </section>
    );
}

function H3({ children }: { children: ReactNode }) {
    return <h3 className="text-lg font-bold mb-2 mt-5">{children}</h3>;
}

function P({ children }: { children: ReactNode }) {
    return <p className="mb-3 leading-relaxed">{children}</p>;
}

function List({ children }: { children: ReactNode }) {
    return <ul className="list-disc pl-5 mb-3 space-y-1 leading-relaxed">{children}</ul>;
}

function Code({ children }: { children: ReactNode }) {
    return <code className="text-sm bg-white/10 rounded px-1">{children}</code>;
}

function ExtLink({ href, children }: { href: string; children?: ReactNode }) {
    return (
        <a href={href} className={linkClass} target="_blank" rel="noopener noreferrer">
            {children ?? href.replace(/^https?:\/\//, "")}
        </a>
    );
}

function OperatorAddress({ language }: { language: Language }) {
    return (
        <address className="not-italic mb-3 leading-relaxed">
            <strong>{operator.businessName}</strong><br />
            {language === "de" ? "Inhaber" : "Owner"}: {operator.owner}<br />
            {operator.street}<br />
            {operator.postalCode} {operator.city}<br />
            {language === "de" ? "Telefon" : "Phone"}: <a href={operator.phoneHref} className={linkClass}>{operator.phoneDisplay}</a><br />
            E-Mail: <a href={`mailto:${operator.email}`} className={linkClass}>{operator.email}</a>
        </address>
    );
}

function Highlight({ children }: { children: ReactNode }) {
    return <div className="border border-yellow-400/40 bg-yellow-400/5 rounded-lg p-4 mb-3">{children}</div>;
}

const policyVersion = POLICY_VERSION.replace(/^v/, "");

function DatenschutzDE() {
    return (
        <>
            <h1 className="text-center text-4xl font-bold mb-3">Datenschutzerklärung</h1>
            <p className="text-center text-gray-400 mb-10">
                Stand: {privacyPolicyUpdated.de} · Version {policyVersion}
            </p>

            <Section title="1. Verantwortlicher">
                <P>Verantwortlich für die Datenverarbeitung auf dieser Website im Sinne der Datenschutz-Grundverordnung (DSGVO) ist:</P>
                <OperatorAddress language="de" />
                <P>Bei Fragen zum Datenschutz oder wenn Sie Ihre Rechte (Abschnitt 13) ausüben möchten, erreichen Sie uns jederzeit unter den oben genannten Kontaktdaten.</P>
            </Section>

            <Section title="2. Überblick und Rechtsgrundlagen">
                <P>Personenbezogene Daten sind alle Angaben, mit denen Sie persönlich identifiziert werden können. Wir verarbeiten sie nur, soweit dies für den Betrieb dieser Website, für Ihre Anfragen, Reservierungen und Gutscheinbestellungen erforderlich ist oder Sie eingewilligt haben. Wir verkaufen keine Daten und nutzen sie nicht für Werbung.</P>
                <P>Wir stützen die Verarbeitung auf folgende Rechtsgrundlagen:</P>
                <List>
                    <li><strong>Art. 6 Abs. 1 lit. a DSGVO</strong>: Ihre Einwilligung</li>
                    <li><strong>Art. 6 Abs. 1 lit. b DSGVO</strong>: Erfüllung eines Vertrags oder vorvertragliche Maßnahmen</li>
                    <li><strong>Art. 6 Abs. 1 lit. c DSGVO</strong>: rechtliche Verpflichtung (z. B. steuerliche Aufbewahrungspflichten)</li>
                    <li><strong>Art. 6 Abs. 1 lit. f DSGVO</strong>: berechtigtes Interesse (z. B. sicherer und stabiler Betrieb der Website)</li>
                    <li><strong>§ 25 TDDDG</strong>: Speichern von und Zugriff auf Informationen in Ihrem Endgerät (Cookies, lokaler Speicher) nur mit Ihrer Einwilligung (Abs. 1), es sei denn, dies ist für einen von Ihnen gewünschten Dienst unbedingt erforderlich (Abs. 2 Nr. 2)</li>
                </List>
                <P>Wir löschen personenbezogene Daten, sobald der Zweck der Verarbeitung entfällt und keine gesetzlichen Aufbewahrungspflichten entgegenstehen. Die jeweiligen Speicherfristen nennen wir in den folgenden Abschnitten.</P>
            </Section>

            <Section title="3. Hosting und Server-Logfiles">
                <P>Diese Website läuft auf einem Server der <strong>IONOS SE</strong>, Elgendorfer Str. 57, 56410 Montabaur. Auf diesem Server betreiben wir auch unsere Datenbank, unsere Webanalyse (Abschnitt 6) und unseren Spam-Schutz (Abschnitt 7). Mit IONOS haben wir einen Vertrag über Auftragsverarbeitung nach Art. 28 DSGVO geschlossen; IONOS verarbeitet die Daten nur nach unseren Weisungen.</P>
                <P>Bei jedem Seitenaufruf übermittelt Ihr Browser automatisch technische Daten, die in Server-Logfiles verarbeitet werden:</P>
                <List>
                    <li>IP-Adresse</li>
                    <li>Datum und Uhrzeit des Zugriffs</li>
                    <li>aufgerufene Seite bzw. Datei und HTTP-Statuscode</li>
                    <li>Referrer-URL (die zuvor besuchte Seite)</li>
                    <li>Browser und Betriebssystem (User-Agent)</li>
                </List>
                <P>Wir benötigen diese Daten, um die Website auszuliefern, ihre Stabilität und Sicherheit zu gewährleisten und Fehler zu analysieren (Art. 6 Abs. 1 lit. f DSGVO). Zum Schutz vor Missbrauch begrenzen wir zudem die Zahl der Anfragen an unsere Schnittstellen je IP-Adresse. Dafür wird die IP-Adresse nur im Arbeitsspeicher des Servers gehalten und nicht in einer Datenbank gespeichert. Logfiles bewahren wir nur so lange auf, wie es für diese Zwecke erforderlich ist, und löschen sie danach.</P>
            </Section>

            <Section title="4. Cookies und lokale Speicherung">
                <P>Wir verwenden nur wenige Cookies und vergleichbare Technologien wie den lokalen Speicher Ihres Browsers. Schriftarten und Symbole laden wir von unserem eigenen Server. Beim Besuch der Website wird daher keine Verbindung zu Google Fonts oder anderen Content-Delivery-Netzwerken hergestellt.</P>

                <H3>Notwendig (ohne Einwilligung)</H3>
                <P>Diese Einträge sind für die von Ihnen genutzten Funktionen unbedingt erforderlich (§ 25 Abs. 2 Nr. 2 TDDDG; Art. 6 Abs. 1 lit. f DSGVO):</P>
                <List>
                    <li><Code>cc_cookie</Code> (Cookie, ca. 6 Monate): speichert Ihre Auswahl im Cookie-Banner.</li>
                    <li><Code>consent_id</Code> (lokaler Speicher, bis Sie ihn löschen): eine zufällige Kennung, mit der wir Ihre Einwilligung nachweisen können (Abschnitt 5).</li>
                    <li><Code>language</Code> (lokaler Speicher, bis Sie ihn löschen): Ihre gewählte Sprache.</li>
                    <li>Hinweis-Merker (Sitzungsspeicher, bis Sie den Browser schließen): merken sich, ob Sie Hinweise wie die Feiertags-Öffnungszeiten oder das Silvester-Pop-up geschlossen haben.</li>
                    <li>Cookies von Stripe auf der Gutscheinseite zur sicheren Zahlungsabwicklung und Betrugsprävention (Abschnitt 10).</li>
                </List>

                <H3>Funktional (nur mit Ihrer Einwilligung)</H3>
                <P>Die folgenden Dienste laden wir erst, wenn Sie im Cookie-Banner den funktionalen Cookies zustimmen (§ 25 Abs. 1 TDDDG; Art. 6 Abs. 1 lit. a DSGVO). Bis dahin werden keine Daten an die Anbieter übermittelt.</P>
                <List>
                    <li>Reservierungswidget von OpenTable (Abschnitt 8)</li>
                    <li>Kartenansicht von Google Maps (Abschnitt 9)</li>
                </List>

                <H3>Statistik (nur mit Ihrer Einwilligung)</H3>
                <P>Unsere Webanalyse mit Umami (Abschnitt 6) läuft nur, wenn Sie im Cookie-Banner der Kategorie „Statistik“ zustimmen (§ 25 Abs. 1 TDDDG; Art. 6 Abs. 1 lit. a DSGVO). Ohne Ihre Einwilligung wird das Umami-Skript nicht geladen.</P>

                <H3>Einstellungen ändern und Einwilligung widerrufen</H3>
                <P>Über das Cookie-Symbol unten links auf jeder Seite können Sie Ihre Auswahl jederzeit ändern und Ihre Einwilligung mit Wirkung für die Zukunft widerrufen. Die Rechtmäßigkeit der bis zum Widerruf erfolgten Verarbeitung bleibt davon unberührt. Außerdem können Sie Cookies und lokale Daten jederzeit in Ihrem Browser löschen.</P>
            </Section>

            <Section title="5. Nachweis Ihrer Einwilligung (Consent-Log)">
                <P>Wenn Sie im Cookie-Banner eine Auswahl treffen oder ändern, speichern wir zum Nachweis Ihrer Einwilligung (Art. 7 Abs. 1 DSGVO) folgende Daten in unserer Datenbank:</P>
                <List>
                    <li>Ihre Consent-ID</li>
                    <li>Datum und Uhrzeit</li>
                    <li>Ihre Auswahl (welche Kategorien Sie akzeptiert haben)</li>
                    <li>Browser-Kennung (User-Agent)</li>
                    <li>einen Hashwert Ihrer IP-Adresse (SHA-256 mit geheimem Schlüssel). Die IP-Adresse selbst speichern wir nicht.</li>
                    <li>die Version dieser Datenschutzerklärung</li>
                </List>
                <P>Rechtsgrundlage ist Art. 6 Abs. 1 lit. c DSGVO in Verbindung mit Art. 7 Abs. 1 DSGVO. Wir geben diese Daten nicht an Dritte weiter. Einträge, die älter als 12 Monate sind, werden bei einer monatlichen Prüfung automatisch gelöscht. Ihre Consent-ID finden Sie in den Cookie-Einstellungen. Bitte geben Sie sie an, wenn Sie Fragen zu Ihrer Einwilligung haben.</P>
            </Section>

            <Section title="6. Webanalyse mit Umami">
                <P>Um zu verstehen, wie unsere Website genutzt wird, und sie zu verbessern, verwenden wir die Open-Source-Software <strong>Umami</strong>. Umami läuft auf unserem eigenen Server (umami.sanjiskitchen.de), es werden keine Daten an Dritte übermittelt. Umami setzt keine Cookies und legt keine Daten auf Ihrem Endgerät ab. Das Umami-Skript liest beim Laden aber Eigenschaften Ihres Browsers aus (z. B. Bildschirmgröße und Sprache) und prüft im lokalen Speicher, ob ein Opt-out-Eintrag (<Code>umami.disabled</Code>) gesetzt ist.</P>
                <P>Erfasst werden die aufgerufenen Seiten, die Referrer-URL, Browser, Betriebssystem, Gerätetyp, Bildschirmgröße, Sprache, der ungefähre Standort (Land, Region und Stadt, aus der IP-Adresse abgeleitet), Messwerte zur Ladegeschwindigkeit der Seiten (Core Web Vitals) sowie einzelne Interaktionen, etwa ein Klick auf unsere Telefonnummer, ein Sprachwechsel oder ein Gutscheinkauf (mit Betrag und Währung, ohne Angaben zu Ihrer Person).</P>
                <P>Ihre IP-Adresse wird nicht gespeichert. Besuche werden über einen regelmäßig wechselnden Hashwert zusammengefasst, der aus IP-Adresse, Browser-Kennung und einem geheimen Schlüssel gebildet wird. Die Daten sind damit pseudonymisiert. Wir führen sie nicht mit anderen Daten zusammen und versuchen nicht, Sie zu identifizieren.</P>
                <P>Umami wird nur geladen, wenn Sie im Cookie-Banner der Kategorie „Statistik“ zustimmen. Rechtsgrundlage ist Ihre Einwilligung (§ 25 Abs. 1 TDDDG; Art. 6 Abs. 1 lit. a DSGVO). Ohne Einwilligung wird das Skript nicht geladen und es werden keine Daten an Umami gesendet. Wenn Sie Ihre Einwilligung über das Cookie-Symbol unten links widerrufen, endet die Erfassung sofort, und solange keine Einwilligung vorliegt, wird nichts erfasst.</P>
            </Section>

            <Section title="7. Kontaktformular und E-Mail">
                <P>Wenn Sie uns über das Kontaktformular oder per E-Mail schreiben, etwa für eine Gruppenreservierung, verarbeiten wir Ihre Angaben (Name, E-Mail-Adresse, Betreff, Nachricht), um Ihre Anfrage zu bearbeiten. Nachrichten aus dem Kontaktformular senden wir per E-Mail an unser Postfach; Sie erhalten eine Kopie an die angegebene Adresse.</P>
                <P>Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO, wenn Ihre Anfrage mit einem Vertrag zusammenhängt (z. B. einer Reservierung), ansonsten Art. 6 Abs. 1 lit. f DSGVO (unser Interesse, Anfragen zu beantworten). Wir löschen Ihre Anfrage, sobald sie abschließend bearbeitet ist und keine gesetzlichen Aufbewahrungspflichten bestehen.</P>

                <H3>Spam-Schutz (Cap)</H3>
                <P>Um das Kontaktformular vor Spam zu schützen, nutzen wir die Open-Source-Lösung <strong>Cap</strong>, die auf unserem eigenen Server läuft. Ihr Browser löst dabei eine kleine Rechenaufgabe (Proof-of-Work). Cap setzt keine Cookies und übermittelt keine Daten an Dritte; verarbeitet werden nur die technisch nötigen Verbindungsdaten wie Ihre IP-Adresse. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO (Schutz vor Missbrauch).</P>

                <H3>E-Mail-Versand über Google</H3>
                <P>Für Nachrichten aus dem Kontaktformular sowie für Bestellbestätigungen und Gutscheine nutzen wir den E-Mail-Dienst Gmail der <strong>Google Ireland Limited</strong>, Gordon House, Barrow Street, Dublin 4, Irland. Dabei werden Inhalt und Metadaten der E-Mails auf Servern von Google verarbeitet. Eine Übermittlung an die Google LLC in den USA ist möglich. Google LLC ist unter dem EU-US Data Privacy Framework zertifiziert, für das ein Angemessenheitsbeschluss der EU-Kommission besteht (Art. 45 DSGVO). Soweit eine Übermittlung nicht davon erfasst ist, stützt sich Google auf die Standardvertragsklauseln der EU-Kommission (Art. 46 Abs. 2 lit. c DSGVO). Weitere Informationen: <ExtLink href="https://policies.google.com/privacy" /></P>
            </Section>

            <Section title="8. Tischreservierung über OpenTable">
                <P>Für Online-Reservierungen binden wir das Reservierungswidget von <strong>OpenTable</strong> ein (ein Unternehmen der Booking Holdings Inc., USA). Das Widget wird erst geladen, wenn Sie den funktionalen Cookies zugestimmt haben (§ 25 Abs. 1 TDDDG; Art. 6 Abs. 1 lit. a DSGVO). Dann stellt Ihr Browser eine Verbindung zu OpenTable her: Dabei werden unter anderem Ihre IP-Adresse und Browserdaten übertragen, und OpenTable kann Cookies setzen.</P>
                <P>Wenn Sie reservieren, verarbeitet OpenTable Ihre Angaben (z. B. Name, E-Mail-Adresse, Telefonnummer, Datum, Uhrzeit, Personenzahl und Anmerkungen) und übermittelt sie an uns, damit wir Ihre Reservierung verwalten können (Art. 6 Abs. 1 lit. b DSGVO). Für Ihr OpenTable-Konto und die eigene Datenverarbeitung von OpenTable ist OpenTable verantwortlich. Eine Übermittlung in Drittländer wie die USA ist möglich. Einzelheiten finden Sie in der Datenschutzerklärung von OpenTable: <ExtLink href="https://www.opentable.com/legal/privacy-policy" /></P>
                <P>Reservierungslinks für Sonderveranstaltungen (z. B. Silvester) führen direkt zu OpenTable. Dort gilt ebenfalls die Datenschutzerklärung von OpenTable.</P>
            </Section>

            <Section title="9. Google Maps">
                <P>Um unseren Standort anzuzeigen, binden wir eine Karte von Google Maps der <strong>Google Ireland Limited</strong> (Anschrift siehe Abschnitt 7) ein. Die Karte wird erst geladen, wenn Sie den funktionalen Cookies zugestimmt haben (§ 25 Abs. 1 TDDDG; Art. 6 Abs. 1 lit. a DSGVO). Dann werden unter anderem Ihre IP-Adresse an Google übertragen, und Google kann Cookies setzen. Eine Übermittlung an die Google LLC in den USA ist möglich (Data Privacy Framework bzw. Standardvertragsklauseln, siehe Abschnitt 7).</P>
                <P>Unsere Links zu Parkhäusern und zur Wegbeschreibung öffnen Google Maps in einem neuen Tab. Dort gilt die Datenschutzerklärung von Google: <ExtLink href="https://policies.google.com/privacy" /></P>
            </Section>

            <Section title="10. Gutscheinkauf und Zahlung (Stripe)">
                <P>Gutscheine können Sie direkt auf unserer Website kaufen. Die Zahlung wickelt der Zahlungsdienstleister <strong>Stripe Payments Europe, Ltd.</strong>, 1 Grand Canal Street Lower, Grand Canal Dock, Dublin, D02 H210, Irland, ab. Das Bezahlformular stellt Stripe bereit. Ihre Zahlungsdaten (z. B. Kartennummer) geben Sie ausschließlich bei Stripe ein, wir erhalten sie nicht.</P>
                <P>Stripe verarbeitet Ihre Angaben im Bezahlformular (z. B. E-Mail-Adresse, Name, ggf. Telefonnummer und Rechnungsadresse, Zahlungsdaten) sowie Geräte- und Verbindungsdaten wie Ihre IP-Adresse und setzt Cookies, um die Zahlung abzuwickeln und Betrug zu verhindern. Dazu bewertet Stripe jede Zahlung automatisiert auf Betrugsrisiken (Stripe Radar); Zahlungen mit hohem Risiko können dabei abgelehnt werden. Für bestimmte Zwecke, etwa Betrugsprävention und eigene gesetzliche Pflichten, ist Stripe selbst verantwortlich. Eine Übermittlung an die Stripe, Inc. in den USA ist möglich. Stripe, Inc. ist unter dem EU-US Data Privacy Framework zertifiziert; soweit eine Übermittlung nicht davon erfasst ist, stützt sich Stripe auf die Standardvertragsklauseln der EU-Kommission (Art. 46 Abs. 2 lit. c DSGVO). Weitere Informationen: <ExtLink href="https://stripe.com/de/privacy" /></P>
                <P>Nach erfolgreicher Zahlung speichern wir Ihren Namen, Ihre E-Mail-Adresse, ggf. Ihre Telefonnummer, den Betrag, das Bestelldatum, die Zahlungsreferenz von Stripe sowie den Gutscheincode mit Wert und Gültigkeit. Gutschein und Bestellbestätigung senden wir Ihnen per E-Mail (Abschnitt 7).</P>
                <P>Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO (Vertragserfüllung) und, für die Aufbewahrung, Art. 6 Abs. 1 lit. c DSGVO. Buchungsrelevante Unterlagen bewahren wir nach § 147 AO und § 257 HGB bis zu 8 Jahre auf, Geschäftsbriefe 6 Jahre. Danach werden die Daten gelöscht.</P>
            </Section>

            <Section title="11. Instagram und externe Links">
                <P>Wir verlinken auf unser Instagram-Profil (Meta Platforms Ireland Limited, Merrion Road, Dublin 4, D04 X2K5, Irland). Das ist ein einfacher Link und kein eingebettetes Plugin: Daten werden erst übertragen, wenn Sie den Link anklicken. Danach gilt die Datenschutzerklärung von Meta: <ExtLink href="https://help.instagram.com/519522125107875" /></P>
                <P>Links auf E-Mail-Adressen und Telefonnummern (<Code>mailto:</Code>, <Code>tel:</Code>) öffnen nur Ihr E-Mail-Programm bzw. Ihre Telefon-App. Für Inhalte und Datenverarbeitung externer Websites sind deren Betreiber verantwortlich.</P>
            </Section>

            <Section title="12. Datensicherheit">
                <P>Diese Website nutzt aus Sicherheitsgründen eine TLS-Verschlüsselung. Eine verschlüsselte Verbindung erkennen Sie an „https://“ und dem Schloss-Symbol in der Adresszeile Ihres Browsers. Zugriff auf gespeicherte Daten haben nur berechtigte Personen über einen passwortgeschützten Verwaltungsbereich.</P>
            </Section>

            <Section title="13. Ihre Rechte">
                <P>Sie haben uns gegenüber folgende Rechte bezüglich Ihrer personenbezogenen Daten:</P>
                <List>
                    <li>Auskunft (Art. 15 DSGVO)</li>
                    <li>Berichtigung (Art. 16 DSGVO)</li>
                    <li>Löschung (Art. 17 DSGVO)</li>
                    <li>Einschränkung der Verarbeitung (Art. 18 DSGVO)</li>
                    <li>Datenübertragbarkeit (Art. 20 DSGVO)</li>
                    <li>Widerruf einer Einwilligung mit Wirkung für die Zukunft (Art. 7 Abs. 3 DSGVO)</li>
                </List>
                <Highlight>
                    <p className="font-bold mb-2">Widerspruchsrecht (Art. 21 DSGVO)</p>
                    <p className="leading-relaxed">Verarbeiten wir Ihre Daten auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO, können Sie aus Gründen, die sich aus Ihrer besonderen Situation ergeben, jederzeit Widerspruch einlegen. Wir verarbeiten die Daten dann nicht mehr, es sei denn, wir können zwingende schutzwürdige Gründe nachweisen, die Ihre Interessen überwiegen, oder die Verarbeitung dient der Geltendmachung, Ausübung oder Verteidigung von Rechtsansprüchen.</p>
                </Highlight>
                <P>Um Ihre Rechte auszuüben, genügt eine Nachricht an <a href={`mailto:${operator.email}`} className={linkClass}>{operator.email}</a>.</P>
                <H3>Beschwerderecht bei einer Aufsichtsbehörde</H3>
                <P>Sie haben das Recht, sich bei einer Datenschutz-Aufsichtsbehörde zu beschweren (Art. 77 DSGVO). Für uns zuständig ist das {supervisoryAuthority.name}, {supervisoryAuthority.address}, <ExtLink href={supervisoryAuthority.url} />.</P>
            </Section>

            <Section title="14. Pflicht zur Bereitstellung und automatisierte Entscheidungen">
                <P>Sie sind nicht verpflichtet, uns personenbezogene Daten bereitzustellen. Ohne die erforderlichen Angaben können wir Ihre Anfrage, Reservierung oder Bestellung jedoch nicht bearbeiten.</P>
                <P>Wir selbst treffen keine automatisierten Entscheidungen einschließlich Profiling (Art. 22 DSGVO). Beim Gutscheinkauf prüft Stripe jedoch automatisiert das Betrugsrisiko und kann eine Zahlung ablehnen (Abschnitt 10). In diesem Fall können Sie eine andere Zahlungsart verwenden oder sich an uns wenden.</P>
            </Section>

            <Section title="15. Änderungen dieser Datenschutzerklärung">
                <P>Wir passen diese Datenschutzerklärung an, wenn sich unsere Website oder die Rechtslage ändert. Es gilt jeweils die auf dieser Seite veröffentlichte Fassung.</P>
            </Section>
        </>
    );
}

function PrivacyEN() {
    return (
        <>
            <h1 className="text-center text-4xl font-bold mb-3">Privacy Policy</h1>
            <p className="text-center text-gray-400 mb-4">
                Last updated: {privacyPolicyUpdated.en} · Version {policyVersion}
            </p>
            <p className="text-center text-gray-400 text-sm mb-10">
                This English version is provided for convenience. In case of doubt, the German version prevails.
            </p>

            <Section title="1. Controller">
                <P>The controller responsible for data processing on this website within the meaning of the General Data Protection Regulation (GDPR) is:</P>
                <OperatorAddress language="en" />
                <P>If you have questions about data protection or want to exercise your rights (section 13), you can contact us at any time using the details above.</P>
            </Section>

            <Section title="2. Overview and legal bases">
                <P>Personal data is any information that can be used to identify you personally. We only process it where this is necessary to run this website and to handle your enquiries, reservations and voucher orders, or where you have given your consent. We do not sell data and do not use it for advertising.</P>
                <P>We rely on the following legal bases:</P>
                <List>
                    <li><strong>Art. 6(1)(a) GDPR</strong>: your consent</li>
                    <li><strong>Art. 6(1)(b) GDPR</strong>: performance of a contract or pre-contractual steps</li>
                    <li><strong>Art. 6(1)(c) GDPR</strong>: legal obligation (e.g. tax record-keeping duties)</li>
                    <li><strong>Art. 6(1)(f) GDPR</strong>: legitimate interest (e.g. secure and stable operation of the website)</li>
                    <li><strong>§ 25 TDDDG</strong> (German Telecommunications Digital Services Data Protection Act): storing or accessing information on your device (cookies, local storage) only with your consent (para. 1), unless strictly necessary for a service you have requested (para. 2 no. 2)</li>
                </List>
                <P>We delete personal data as soon as the purpose of processing no longer applies and no statutory retention period requires us to keep it. The specific retention periods are given in the sections below.</P>
            </Section>

            <Section title="3. Hosting and server log files">
                <P>This website runs on a server provided by <strong>IONOS SE</strong>, Elgendorfer Str. 57, 56410 Montabaur, Germany. Our database, our web analytics (section 6) and our spam protection (section 7) also run on this server. We have concluded a data processing agreement with IONOS under Art. 28 GDPR; IONOS processes the data only on our instructions.</P>
                <P>Each time you open a page, your browser automatically sends technical data that is processed in server log files:</P>
                <List>
                    <li>IP address</li>
                    <li>date and time of access</li>
                    <li>page or file requested and HTTP status code</li>
                    <li>referrer URL (the page you came from)</li>
                    <li>browser and operating system (user agent)</li>
                </List>
                <P>We need this data to deliver the website, keep it stable and secure, and analyse errors (Art. 6(1)(f) GDPR). To prevent abuse, we also limit the number of requests to our interfaces per IP address. For this, the IP address is only held in the server&apos;s memory and is not stored in a database. We keep log files only as long as needed for these purposes and delete them afterwards.</P>
            </Section>

            <Section title="4. Cookies and local storage">
                <P>We use only a few cookies and similar technologies such as your browser&apos;s local storage. Fonts and icons are loaded from our own server, so visiting the website does not connect you to Google Fonts or any other content delivery network.</P>

                <H3>Necessary (no consent required)</H3>
                <P>These entries are strictly necessary for the features you use (§ 25(2) no. 2 TDDDG; Art. 6(1)(f) GDPR):</P>
                <List>
                    <li><Code>cc_cookie</Code> (cookie, about 6 months): stores your choice in the cookie banner.</li>
                    <li><Code>consent_id</Code> (local storage, until you delete it): a random ID we use to document your consent (section 5).</li>
                    <li><Code>language</Code> (local storage, until you delete it): your chosen language.</li>
                    <li>Notice flags (session storage, until you close the browser): remember whether you closed notices such as the holiday opening hours or the New Year&apos;s Eve pop-up.</li>
                    <li>Stripe cookies on the voucher page for secure payment processing and fraud prevention (section 10).</li>
                </List>

                <H3>Functional (only with your consent)</H3>
                <P>We only load the following services once you accept functional cookies in the cookie banner (§ 25(1) TDDDG; Art. 6(1)(a) GDPR). Until then, no data is sent to these providers.</P>
                <List>
                    <li>OpenTable reservation widget (section 8)</li>
                    <li>Google Maps map view (section 9)</li>
                </List>

                <H3>Statistics (only with your consent)</H3>
                <P>Our web analytics with Umami (section 6) only run if you accept the “Statistics” category in the cookie banner (§ 25(1) TDDDG; Art. 6(1)(a) GDPR). Without your consent, the Umami script is not loaded.</P>

                <H3>Changing your settings and withdrawing consent</H3>
                <P>Use the cookie icon at the bottom left of every page to change your choice or withdraw your consent with effect for the future at any time. This does not affect the lawfulness of processing carried out before the withdrawal. You can also delete cookies and local data in your browser at any time.</P>
            </Section>

            <Section title="5. Record of your consent (consent log)">
                <P>When you make or change a choice in the cookie banner, we store the following data in our database to document your consent (Art. 7(1) GDPR):</P>
                <List>
                    <li>your consent ID</li>
                    <li>date and time</li>
                    <li>your choice (which categories you accepted)</li>
                    <li>browser identifier (user agent)</li>
                    <li>a hash of your IP address (SHA-256 with a secret key). We do not store the IP address itself.</li>
                    <li>the version of this privacy policy</li>
                </List>
                <P>The legal basis is Art. 6(1)(c) GDPR in conjunction with Art. 7(1) GDPR. We do not share this data with third parties. Entries older than 12 months are deleted automatically in a monthly check. You can find your consent ID in the cookie settings; please include it if you have questions about your consent.</P>
            </Section>

            <Section title="6. Web analytics with Umami">
                <P>To understand how our website is used and to improve it, we use the open-source software <strong>Umami</strong>. Umami runs on our own server (umami.sanjiskitchen.de) and no data is shared with third parties. Umami does not set cookies and does not store any data on your device. When it loads, however, the Umami script reads properties of your browser (e.g. screen size and language) and checks local storage for an opt-out entry (<Code>umami.disabled</Code>).</P>
                <P>It records the pages viewed, the referrer URL, browser, operating system, device type, screen size, language, approximate location (country, region and city, derived from the IP address), page loading-speed metrics (Core Web Vitals) and certain interactions, such as tapping our phone number, switching the language or buying a voucher (with amount and currency, but no details about you).</P>
                <P>Your IP address is not stored. Visits are grouped using a regularly changing hash built from the IP address, the browser identifier and a secret key, so the data is pseudonymised. We do not combine it with other data and do not try to identify you.</P>
                <P>Umami is only loaded if you accept the “Statistics” category in the cookie banner. The legal basis is your consent (§ 25(1) TDDDG; Art. 6(1)(a) GDPR). Without consent, the script is not loaded and no data is sent to Umami. If you withdraw your consent via the cookie icon at the bottom left, collection stops immediately, and nothing is collected while consent is withdrawn.</P>
            </Section>

            <Section title="7. Contact form and email">
                <P>When you write to us via the contact form or by email, for example about a group reservation, we process your details (name, email address, subject, message) to handle your enquiry. Messages from the contact form are sent by email to our mailbox, and you receive a copy at the address you entered.</P>
                <P>The legal basis is Art. 6(1)(b) GDPR where your enquiry relates to a contract (e.g. a reservation), otherwise Art. 6(1)(f) GDPR (our interest in answering enquiries). We delete your enquiry once it has been fully dealt with, unless statutory retention periods apply.</P>

                <H3>Spam protection (Cap)</H3>
                <P>To protect the contact form from spam, we use the open-source solution <strong>Cap</strong>, which runs on our own server. Your browser solves a small computing task (proof of work). Cap does not set cookies and does not share data with third parties; it only processes the technical connection data it needs, such as your IP address. The legal basis is Art. 6(1)(f) GDPR (preventing abuse).</P>

                <H3>Sending emails via Google</H3>
                <P>For messages from the contact form, order confirmations and vouchers, we use the Gmail email service of <strong>Google Ireland Limited</strong>, Gordon House, Barrow Street, Dublin 4, Ireland. The content and metadata of these emails are processed on Google&apos;s servers, and may be transferred to Google LLC in the USA. Google LLC is certified under the EU-US Data Privacy Framework, which is covered by an adequacy decision of the European Commission (Art. 45 GDPR). Where a transfer is not covered by it, Google relies on the European Commission&apos;s standard contractual clauses (Art. 46(2)(c) GDPR). More information: <ExtLink href="https://policies.google.com/privacy" /></P>
            </Section>

            <Section title="8. Table reservations via OpenTable">
                <P>For online reservations we embed the reservation widget of <strong>OpenTable</strong> (part of Booking Holdings Inc., USA). The widget is only loaded once you accept functional cookies (§ 25(1) TDDDG; Art. 6(1)(a) GDPR). Your browser then connects to OpenTable, which receives data such as your IP address and browser information and may set cookies.</P>
                <P>When you book, OpenTable processes your details (e.g. name, email address, phone number, date, time, party size and notes) and passes them to us so we can manage your reservation (Art. 6(1)(b) GDPR). OpenTable is responsible for your OpenTable account and its own processing. Data may be transferred to third countries such as the USA. For details, see OpenTable&apos;s privacy policy: <ExtLink href="https://www.opentable.com/legal/privacy-policy" /></P>
                <P>Reservation links for special events (e.g. New Year&apos;s Eve) take you straight to OpenTable, where OpenTable&apos;s privacy policy applies as well.</P>
            </Section>

            <Section title="9. Google Maps">
                <P>To show our location, we embed a map from Google Maps, provided by <strong>Google Ireland Limited</strong> (address in section 7). The map is only loaded once you accept functional cookies (§ 25(1) TDDDG; Art. 6(1)(a) GDPR). Google then receives data such as your IP address and may set cookies. Data may be transferred to Google LLC in the USA (Data Privacy Framework or standard contractual clauses, see section 7).</P>
                <P>Our links to car parks and directions open Google Maps in a new tab, where Google&apos;s privacy policy applies: <ExtLink href="https://policies.google.com/privacy" /></P>
            </Section>

            <Section title="10. Voucher purchases and payment (Stripe)">
                <P>You can buy vouchers directly on our website. Payments are handled by the payment provider <strong>Stripe Payments Europe, Ltd.</strong>, 1 Grand Canal Street Lower, Grand Canal Dock, Dublin, D02 H210, Ireland. The payment form is provided by Stripe. You enter your payment details (e.g. card number) only with Stripe; we never receive them.</P>
                <P>Stripe processes the details you enter in the payment form (e.g. email address, name, phone number and billing address where requested, payment details) as well as device and connection data such as your IP address, and sets cookies to process the payment and prevent fraud. To do so, Stripe automatically scores every payment for fraud risk (Stripe Radar), and high-risk payments may be declined. Stripe is itself responsible for certain purposes, such as fraud prevention and its own legal obligations. Data may be transferred to Stripe, Inc. in the USA. Stripe, Inc. is certified under the EU-US Data Privacy Framework; where a transfer is not covered by it, Stripe relies on the European Commission&apos;s standard contractual clauses (Art. 46(2)(c) GDPR). More information: <ExtLink href="https://stripe.com/privacy" /></P>
                <P>After a successful payment we store your name, email address, phone number (if provided), the amount, the order date, Stripe&apos;s payment reference and the voucher code with its value and validity. We send you the voucher and the order confirmation by email (section 7).</P>
                <P>The legal basis is Art. 6(1)(b) GDPR (performance of the contract) and, for retention, Art. 6(1)(c) GDPR. We keep accounting records for up to 8 years and business correspondence for 6 years under § 147 of the German Fiscal Code (AO) and § 257 of the German Commercial Code (HGB). The data is then deleted.</P>
            </Section>

            <Section title="11. Instagram and external links">
                <P>We link to our Instagram profile (Meta Platforms Ireland Limited, Merrion Road, Dublin 4, D04 X2K5, Ireland). This is a plain link, not an embedded plugin: no data is transferred until you click it. Meta&apos;s privacy policy then applies: <ExtLink href="https://help.instagram.com/519522125107875" /></P>
                <P>Email and phone links (<Code>mailto:</Code>, <Code>tel:</Code>) only open your email program or phone app. The operators of external websites are responsible for their content and data processing.</P>
            </Section>

            <Section title="12. Data security">
                <P>This website uses TLS encryption for security. You can recognise an encrypted connection by &quot;https://&quot; and the padlock icon in your browser&apos;s address bar. Only authorised persons can access stored data, via a password-protected admin area.</P>
            </Section>

            <Section title="13. Your rights">
                <P>You have the following rights regarding your personal data:</P>
                <List>
                    <li>access (Art. 15 GDPR)</li>
                    <li>rectification (Art. 16 GDPR)</li>
                    <li>erasure (Art. 17 GDPR)</li>
                    <li>restriction of processing (Art. 18 GDPR)</li>
                    <li>data portability (Art. 20 GDPR)</li>
                    <li>withdrawal of consent with effect for the future (Art. 7(3) GDPR)</li>
                </List>
                <Highlight>
                    <p className="font-bold mb-2">Right to object (Art. 21 GDPR)</p>
                    <p className="leading-relaxed">Where we process your data on the basis of Art. 6(1)(f) GDPR, you may object at any time on grounds relating to your particular situation. We will then stop processing the data unless we can demonstrate compelling legitimate grounds that override your interests, or the processing serves the establishment, exercise or defence of legal claims.</p>
                </Highlight>
                <P>To exercise your rights, just send a message to <a href={`mailto:${operator.email}`} className={linkClass}>{operator.email}</a>.</P>
                <H3>Right to lodge a complaint</H3>
                <P>You have the right to lodge a complaint with a data protection supervisory authority (Art. 77 GDPR). The authority responsible for us is the {supervisoryAuthority.name}, {supervisoryAuthority.address}, Germany, <ExtLink href={supervisoryAuthority.url} />.</P>
            </Section>

            <Section title="14. Obligation to provide data and automated decisions">
                <P>You are not obliged to provide us with personal data. Without the required details, however, we cannot handle your enquiry, reservation or order.</P>
                <P>We do not make any automated decisions ourselves, including profiling (Art. 22 GDPR). When you buy a voucher, however, Stripe automatically checks the fraud risk and may decline a payment (section 10). If that happens, you can use another payment method or contact us.</P>
            </Section>

            <Section title="15. Changes to this privacy policy">
                <P>We update this privacy policy when our website or the law changes. The version published on this page always applies.</P>
            </Section>
        </>
    );
}

export function DatenschutzContent({ language }: { language: Language }) {
    return (
        <div className="bg-zinc-900 text-white py-16 min-h-screen">
            <div className="max-w-[900px] mx-auto px-4">
                {language === "de" ? <DatenschutzDE /> : <PrivacyEN />}
            </div>
        </div>
    );
}

export default function Datenschutz() {
    const { language } = useLanguage();
    return <DatenschutzContent language={language} />;
}
