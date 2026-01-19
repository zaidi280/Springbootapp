export interface Session {
  id?: number;
  nom?: string;
  dateDebut?: Date;
  dateFin?: Date;
  cours?: any[];
  semestre: string;
  libelle : string;
}
