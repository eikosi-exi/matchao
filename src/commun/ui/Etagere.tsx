import type { ReactNode } from "react";

type EtagereProps = Readonly<{ children: ReactNode }>;

export const Etagere = ({ children }: EtagereProps) => <ul className="etagere">{children}</ul>;
