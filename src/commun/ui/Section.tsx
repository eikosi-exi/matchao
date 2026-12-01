import { useId, type ReactNode } from "react";

type SectionProps = Readonly<{ titre: string; children: ReactNode }>;

export const Section = ({ titre, children }: SectionProps) => {
  const identifiant = useId();
  return (
    <section className="section" aria-labelledby={identifiant}>
      <h2 id={identifiant} className="texte-titre section__titre">
        {titre}
      </h2>
      {children}
    </section>
  );
};
