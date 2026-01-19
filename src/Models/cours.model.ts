import { Formateur } from './formateur.model';
import { Session } from './session.model';
import { Specialite } from './specialite.model';

// Représentation alignée avec l'API Spring
export interface Cours {
  id?: number;
  code?: string;
  titre?: string;
  nom?: string; // compat si l'API renvoie nom
  description?: string;
  dureeHeures?: number;
  contenu?: string[]; // Liste du contenu du cours
  formateur?: Formateur;
  session?: Session & { libelle?: string; semestre?: string };
  specialite?: Specialite;
  groupes?: any[];
}
