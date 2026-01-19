import { Etudiant } from './etudiant.model';
import { Cours } from './cours.model';

export interface Note {
  id?: number;
  valeur?: number;
  etudiant?: Etudiant;
  cours?: Cours;
  commentaire?: string;
  dateNote?: Date;
}
