import { Component, OnInit } from '@angular/core';
import { forkJoin } from 'rxjs';
import { Router } from '@angular/router';
import { AuthService } from '../authentification/auth.service';
import { InscriptionService } from '../../../Services/inscription.service';
import { CoursService } from '../../../Services/cours.service';
import { Cours } from '../../../Models/cours.model';
import { Etudiant } from '../../../Models/etudiant.model';
import { Utilisateur } from '../../../Models/utilisateur.model';

@Component({
  selector: 'app-mes-cours',
  templateUrl: './mes-cours.component.html',
  styleUrls: ['./mes-cours.component.css']
})
export class MesCoursComponent implements OnInit {
  mesCoursInscrits: Cours[] = [];
  loading = false;
  currentUser: Etudiant | null = null;

  constructor(
    private authService: AuthService,
    private inscriptionService: InscriptionService,
    private coursService: CoursService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadCurrentUser();

    // If we refreshed the page and still have a token but no user in memory, fetch it.
    if (!this.currentUser && this.authService.getAccessToken()) {
      this.authService.me().subscribe({
        next: (user) => {
          this.currentUser = user as Etudiant;
          this.loadMesInscriptions();
        },
        error: () => {
          // ignore; user will remain null
        }
      });
    }
  }

  loadCurrentUser(): void {
    this.authService.currentUser$.subscribe(user => {
      const roleName = typeof user?.role === 'string'
        ? user.role
        : user?.role?.nom;

      console.log('currentUser$ emitted', user, 'roleName', roleName);
      if (user && roleName?.toUpperCase() === 'ETUDIANT') {
        this.currentUser = this.normalizeUser(user);
        this.loadMesInscriptions();
      }
    });
  }

  loadMesInscriptions(): void {
    const currentId = Number(this.currentUser?.id);
    console.log('loadMesInscriptions currentId', currentId);
    if (!currentId) return;
    
    this.loading = true;
    this.inscriptionService.findAll().subscribe({
      next: (inscriptions) => {
        console.log('inscriptions response', inscriptions);
        const coursIds = inscriptions
          .filter(i => Number((i.etudiant as any)?.id) === currentId)
          .map(i => (i.cours as any)?.id)
          .filter(id => id);
        console.log('filtered coursIds', coursIds);
        
        if (coursIds.length > 0) {
          this.loadCoursDetails(coursIds);
        } else {
          this.loading = false;
        }
      },
      error: (err) => {
        console.error('Erreur lors du chargement des inscriptions:', err);
        this.loading = false;
      }
    });
  }

  private normalizeUser(user: Utilisateur | null): Etudiant | null {
    if (!user) return null;

    // Some logins store uid instead of id; copy it over so filtering works.
    const id = (user as any).id ?? (user as any).uid;
    return { ...(user as any), id } as Etudiant;
  }

  loadCoursDetails(coursIds: number[]): void {
    const uniqueIds = [...new Set(coursIds)];
    console.log('loadCoursDetails uniqueIds', uniqueIds);
    const requests = uniqueIds.map(id => this.coursService.findById(id));

    // Use forkJoin to wait for all course fetches and preserve Angular subscription handling.
    forkJoin(requests).subscribe({
      next: (results) => {
        console.log('courses fetched', results);
        this.mesCoursInscrits = results.filter(c => !!c) as Cours[];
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
