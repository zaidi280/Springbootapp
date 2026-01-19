import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../authentification/auth.service';
import { CoursService } from '../../../Services/cours.service';
import { GroupeService } from '../../../Services/groupe.service';
import { InscriptionService } from '../../../Services/inscription.service';
import { EtudiantService } from '../../../Services/etudiant.service';
import { Cours } from '../../../Models/cours.model';
import { Etudiant } from '../../../Models/etudiant.model';
import { Role } from 'src/Models/role.model';

@Component({
  selector: 'app-dashboard-etudiant',
  templateUrl: './dashboard-etudiant.component.html',
  styleUrls: ['./dashboard-etudiant.component.css']
})
export class DashboardEtudiantComponent implements OnInit {
  cours: Cours[] = [];
  loading = false;
  currentUser: Etudiant | null = null;
  groupeId: number | null = null;
  excludeCoursIds: number[] = [];


  constructor(
    private authService: AuthService,
    private coursService: CoursService,
    private groupeService: GroupeService,
    private inscriptionService: InscriptionService,
    private etudiantService: EtudiantService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadCurrentUser();
  }

  private getGroupeIdFromUser(u: any): number | null {
    return u?.groupe?.id ?? u?.groupe_id ?? u?.groupeId ?? null;
  }

  loadCurrentUser(): void {
    this.authService.currentUser$.subscribe(user => {
      if (user && user.role?.nom === 'FORMATEUR') {
        // Redirect formateur to their courses page
        this.router.navigate(['/mes-cour-formateur']);
        return;
      }
      if (user && (user.role?.nom === 'ETUDIANT' || this.authService.isCandidat())) {
        this.currentUser = user as Etudiant;
        this.groupeId = this.getGroupeIdFromUser(this.currentUser);
        console.log('Dashboard: Loaded user, groupeId from currentUser$:', this.groupeId, 'user:', user);
        // If groupeId is null, try to load full student profile from backend using uid
        if (!this.groupeId && (user as any)?.uid) {
          console.log('Dashboard: groupeId is null, loading full profile for uid:', (user as any).uid);
          this.loadFullStudentProfile((user as any).uid);
          return;
        }
        if (this.groupeId) {
          console.log('Dashboard: groupeId found, loading exclusions and courses for groupe:', this.groupeId);
          this.loadExclusionsAndCours();
        }
      } else {
        // Try localStorage fallback
        const raw = localStorage.getItem('current_user');
        if (raw) {
          try {
            const stored = JSON.parse(raw);
            this.currentUser = stored as Etudiant;
            this.groupeId = this.getGroupeIdFromUser(stored);
            console.log('Dashboard: Loaded user from localStorage, groupeId:', this.groupeId);
            if (this.groupeId) {
              this.loadExclusionsAndCours();
              return;
            }
            // If stored user has uid but no groupeId, load full profile
            if ((stored as any)?.uid) {
              console.log('Dashboard: localStorage user has no groupeId, loading full profile for uid:', (stored as any).uid);
              this.loadFullStudentProfile((stored as any).uid);
              return;
            }
          } catch (e) {
            console.error('Failed to parse localStorage user', e);
          }
        }
      }
    });
  }

  private loadFullStudentProfile(uid: number): void {
    this.etudiantService.findById(uid).subscribe({
      next: (fullStudent: Etudiant) => {
        this.currentUser = fullStudent;
        this.groupeId = this.getGroupeIdFromUser(this.currentUser);
        if (this.groupeId) {
          this.loadExclusionsAndCours();
        }
      },
      error: (err) => {
        console.error('Failed to load full student profile:', err);
        this.loadAllCours();
      }
    });
  }

  private loadExclusionsAndCours(): void {
    if (!this.groupeId) {
      console.warn('Dashboard: groupeId is null, cannot load courses');
      return;
    }
    const etuId = (this.currentUser as any)?.id;
    console.log('Dashboard: loadExclusionsAndCours called, etuId:', etuId, 'groupeId:', this.groupeId);
    if (!etuId) {
      console.log('Dashboard: etuId not found, skipping inscriptions');
      this.loadCoursByGroupe();
      return;
    }
    // Load inscriptions to exclude already registered courses
    this.inscriptionService.findAll().subscribe({
      next: (inscriptions: any[]) => {
        const myIns = inscriptions.filter(i => (i.etudiant as any)?.id === etuId);
        this.excludeCoursIds = myIns.map(i => (i.cours as any)?.id).filter((id: any) => typeof id === 'number');
        console.log('Dashboard: Inscriptions loaded, excluding courses:', this.excludeCoursIds);
        this.loadCoursByGroupe();
      },
      error: () => {
        // If inscriptions fail, still load courses by group
        console.warn('Dashboard: Failed to load inscriptions, continuing without exclusions');
        this.loadCoursByGroupe();
      }
    });
  }

  loadCoursByGroupe(): void {
    if (!this.groupeId) {
      console.warn('Dashboard: groupeId is null in loadCoursByGroupe, returning');
      return;
    }
    
    console.log('Dashboard: loadCoursByGroupe called with groupeId:', this.groupeId);
    this.loading = true;
    this.coursService.findByGroupe(this.groupeId).subscribe({
      next: (data) => {
        console.log('Dashboard: Backend returned', data.length, 'courses for groupe', this.groupeId);
        this.cours = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading courses by group:', err);
        this.loading = false;
      }
    });
  }

  loadAllCours(): void {
    this.loading = true;
    this.coursService.findAll().subscribe({
      next: (data) => {
        this.cours = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Erreur lors du chargement des cours:', err);
        this.loading = false;
      }
    });
  }

  goToCours(id?: number): void {
    if (id) {
      this.router.navigate(['/cours', id]);
    }
  }

  logout(): void {
    this.authService.logout().subscribe(() => {
      this.router.navigate(['/login']);
    });
  }
}
