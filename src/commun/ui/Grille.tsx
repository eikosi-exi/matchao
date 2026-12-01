import type { ReactNode } from "react";

type GrilleProps = Readonly<{ children: ReactNode }>;

export const Grille = ({ children }: GrilleProps) => <ul className="grille">{children}</ul>;
