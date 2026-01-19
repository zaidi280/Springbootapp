import { Role } from './role.model';

export interface Utilisateur {
  id?: number;
  nom?: string;
  prenom?: string;
  email?: string;
  telephone?: string;
  adresse?: string;
  dateCreation?: Date;
  role?: Role;
}
