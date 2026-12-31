import { WhatsAppButton } from "@/components/WhatsAppButton";
import type { InfoSection } from "@/lib/info-pages";

/** Text sections shared by the info pages and the service and vehicle pages. */
export function InfoSections({ sections }: { sections: InfoSection[] }) {
  return sections.map((section) => (
    <section key={section.heading}>
      <h2>{section.heading}</h2>
      {section.items && <ul>{section.items.map((item) => <li key={item}>{item}</li>)}</ul>}
      {section.paragraphs?.map((text) => <p key={text}>{text}</p>)}
      {section.link &&
        (section.link.whatsapp ? (
          <WhatsAppButton placement="article" className="button button-dark" url={section.link.url}>{section.link.label}</WhatsAppButton>
        ) : (
          <a className="text-link" href={section.link.url} target="_blank" rel="noreferrer">{section.link.label} ↗</a>
        ))}
    </section>
  ));
}
