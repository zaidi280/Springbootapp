import { Specialite } from "./specialite.model";

export interface Groupe {
  id?: number;
  nom?: string;
  description?: string;
  etudiants?: any[];
  specialite ?: Specialite;
}
