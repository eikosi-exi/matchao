import { SourceObservable, type Abonne, type Desabonnement } from "../etat/source-observable";

export type Notification = Readonly<{ id: number; message: string }>;

export const DUREE_AFFICHAGE_NOTIFICATION = 2800;
const NOMBRE_MAXIMAL_VISIBLES = 3;

export class Notifications {
  private readonly source = new SourceObservable<readonly Notification[]>([]);
  private prochainId = 1;

  constructor(private readonly planifier: (action: () => void, delai: number) => void) {}

  lire(): readonly Notification[] {
    return this.source.lire();
  }

  observer(abonne: Abonne): Desabonnement {
    return this.source.observer(abonne);
  }

  publier(message: string): void {
    const notification = { id: this.prochainId++, message };
    this.source.publier([...this.source.lire().slice(1 - NOMBRE_MAXIMAL_VISIBLES), notification]);
    this.planifier(() => this.retirer(notification.id), DUREE_AFFICHAGE_NOTIFICATION);
  }

  private retirer(id: number): void {
    this.source.publier(this.source.lire().filter((notification) => notification.id !== id));
  }
}
