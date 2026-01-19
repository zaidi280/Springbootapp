import { Utilisateur } from './utilisateur.model';
import { Groupe } from './groupe.model';

export interface Etudiant extends Utilisateur {
  numeroEtudiant?: string;
  dateInscription?: Date;
  groupe?: Groupe;
}
