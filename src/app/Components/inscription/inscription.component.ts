import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { InscriptionService } from '../../../Services/inscription.service';
import { AuthService } from '../authentification/auth.service';
import { CoursService } from '../../../Services/cours.service';
import { EtudiantService } from '../../../Services/etudiant.service';
import { Inscription } from '../../../Models/inscription.model';
import { Cours } from '../../../Models/cours.model';
import { Etudiant } from '../../../Models/etudiant.model';

@Component({
  selector: 'app-inscription',
  templateUrl: './inscription.component.html',
  styleUrls: ['./inscription.component.css']
})
export class InscriptionComponent implements OnInit {
  coursId!: number;
  cours: Cours | null = null;
  currentUser: Etudiant | null = null;
  loading = true;
  error = '';
  inscribing = false;
  isAlreadyInscribed = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private snackBar: MatSnackBar,
    private inscriptionService: InscriptionService,
    private authService: AuthService,
    private coursService: CoursService,
    private etudiantService: EtudiantService
  ) {}

  ngOnInit(): void {
    this.coursId = Number(this.route.snapshot.paramMap.get('coursId'));
    if (!this.coursId) {
      this.error = 'Identifiant du cours invalide';
      this.loading = false;
      return;
    }
    
    this.loadCurrentUser();
    this.loadCours();
  }

  loadCurrentUser(): void {
    this.authService.currentUser$.subscribe(user => {
      if (user) {
        const uid = (user as any).uid;
        this.etudiantService.findById(uid).subscribe({
          next: (fullStudent) => {
            this.currentUser = fullStudent;
            this.checkInscription();
          },
          error: () => {
            this.currentUser = { ...(user as any), id: uid } as Etudiant;
            this.checkInscription();
          }
        });
      }
    });
  }

  loadCours(): void {
    this.coursService.findById(this.coursId).subscribe({
      next: (cours) => {
        this.cours = cours;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Cours introuvable';
        this.loading = false;
        console.error('Erreur chargement cours', err);
      }
    });
  }

  checkInscription(): void {
    if (!this.cours?.id || !this.currentUser?.id) return;

    this.inscriptionService.findAll().subscribe({
      next: (inscriptions) => {
        this.isAlreadyInscribed = inscriptions.some(i =>
          Number((i.etudiant as any)?.id) === Number(this.currentUser?.id) &&
          Number((i.cours as any)?.id) === Number(this.cours?.id)
        );
      },
      error: (err) => {
        console.error('Erreur vérification inscription', err);
      }
    });
  }

  inscrire(): void {
    if (!this.currentUser?.id || !this.cours?.id) {
      this.snackBar.open('Informations insuffisantes', 'Fermer', { duration: 3000 });
      return;
    }

    this.inscribing = true;
    
    const payload: Inscription = {
      etudiant: { id: this.currentUser.id } as any,
      cours: { id: this.cours.id } as any,
      dateInscription: new Date(),
      statut: 'EN_ATTENTE'
    };

    this.inscriptionService.create(payload).subscribe({
      next: (res) => {
        this.inscribing = false;
        this.isAlreadyInscribed = true;
        this.snackBar.open('Inscription créée avec succès!', 'Fermer', { duration: 3000 });
        setTimeout(() => {
          this.router.navigate(['/mes-cours']);
        }, 1500);
      },
      error: (err) => {
        this.inscribing = false;
        console.error('Erreur création inscription', err);
        
        // Check if error is due to duplicate inscription
        if (err.status === 409 || err.error?.message?.includes('already')) {
          this.isAlreadyInscribed = true;
          this.snackBar.open('Vous êtes déjà inscrit à ce cours', 'Fermer', { duration: 3000 });
        } else {
          this.snackBar.open("Erreur lors de l'inscription", 'Fermer', { duration: 3000 });
        }
      }
    });
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  goBack(): void {
    this.router.navigate(['/dashboard-etudiant']);
  }
}
