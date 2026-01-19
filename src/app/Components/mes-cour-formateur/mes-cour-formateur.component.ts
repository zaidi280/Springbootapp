import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../authentification/auth.service';
import { CoursService } from '../../../Services/cours.service';
import { Cours } from '../../../Models/cours.model';
import { Utilisateur } from '../../../Models/utilisateur.model';

@Component({
  selector: 'app-mes-cour-formateur',
  templateUrl: './mes-cour-formateur.component.html',
  styleUrls: ['./mes-cour-formateur.component.css']
})
export class MesCourFormateurComponent implements OnInit {
  currentUser: any = null;
  coursList: Cours[] = [];
  loading = false;
  error = '';

  constructor(
    private authService: AuthService,
    private coursService: CoursService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadCurrentUser();
  }

  loadCurrentUser(): void {
    this.authService.currentUser$.subscribe(user => {
      const roleName = typeof user?.role === 'string'
        ? user.role
        : user?.role?.nom;

      if (user && roleName?.toUpperCase() === 'FORMATEUR') {
        this.currentUser = this.normalizeUser(user);
        this.loadCoursFormateur();
      } else {
        this.error = 'Accès réservé aux formateurs';
      }
    });

    // Fallback on page refresh
    if (!this.currentUser && this.authService.getAccessToken()) {
      this.authService.me().subscribe({
        next: (user) => {
          this.currentUser = this.normalizeUser(user as Utilisateur);
          this.loadCoursFormateur();
        },
        error: () => {
          this.error = 'Erreur d\'authentification';
        }
      });
    }
  }

  private normalizeUser(user: Utilisateur | null): any {
    if (!user) return null;
    const id = (user as any).id ?? (user as any).uid;
    return { ...(user as any), id } as Utilisateur;
  }

  private loadCoursFormateur(): void {
    if (!this.currentUser?.id) {
      this.error = 'Utilisateur non trouvé';
      return;
    }

    this.loading = true;
    this.coursService.findByFormateur(Number(this.currentUser.id)).subscribe({
      next: (data) => {
        this.coursList = data || [];
        this.loading = false;
      },
      error: (err) => {
        console.error('Erreur chargement cours:', err);
        this.error = 'Aucun cours trouvé';
        this.loading = false;
      }
    });
  }

  logout(): void {
    this.authService.logout().subscribe(() => {
      this.router.navigate(['/login']);
    });
  }

  goToCourseDetail(coursId: number): void {
    this.router.navigate(['/detail-cour-formateur', coursId]);
  }
}
