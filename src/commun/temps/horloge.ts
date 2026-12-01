export interface Horloge {
  maintenant(): number;
}

export class HorlogeSysteme implements Horloge {
  maintenant(): number {
    return Date.now();
  }
}
