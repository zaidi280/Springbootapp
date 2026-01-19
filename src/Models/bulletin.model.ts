import { Etudiant } from './etudiant.model';
import { Session } from './session.model';
import { Groupe } from './groupe.model';

export interface Bulletin {
  id?: number;
  etudiant?: Etudiant;
  session?: Session;
  groupe?: Groupe;
  moyenneGenerale?: number;
  approuve?: boolean;
  dateValidation?: Date;
}
