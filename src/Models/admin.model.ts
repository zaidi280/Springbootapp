import { Utilisateur } from './utilisateur.model';

export interface Admin extends Utilisateur {
  permissions?: string[];
}
