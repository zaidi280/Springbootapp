import { Utilisateur } from './utilisateur.model';
import { Specialite } from './specialite.model';

export interface Formateur extends Utilisateur {
  specialite?: Specialite;
  cours?: any[];
}
