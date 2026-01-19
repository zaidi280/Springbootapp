import { Cours } from './cours.model';

export interface SeanceCours {
  id?: number;
  dateSeance?: Date | string;
  date?: string; // backend field alias
  heureDebut?: string;
  heureFin?: string;
  heure?: string; // backend field combining start/end
  lieu?: string;
  salle?: string; // backend field alias
  cours?: Cours;
  groupe?: any;
}
