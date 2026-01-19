import { Etudiant } from './etudiant.model';
import { Cours } from './cours.model';

export interface Inscription {
  id?: number;
  etudiant?: Etudiant;
  cours?: Cours;
  dateInscription?: Date;
  statut?: string;
}
