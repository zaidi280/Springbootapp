import { Component, OnInit } from '@angular/core';
import { AuthService } from '../authentification/auth.service';
import { BulletinService } from '../../../Services/bulletin.service';
import { NoteService } from '../../../Services/note.service';
import { Bulletin } from '../../../Models/bulletin.model';
import { Note } from '../../../Models/note.model';
import { Etudiant } from '../../../Models/etudiant.model';
import { Utilisateur } from '../../../Models/utilisateur.model';
import { Router } from '@angular/router';

@Component({
  selector: 'app-bulletin',
  templateUrl: './bulletin.component.html',
  styleUrls: ['./bulletin.component.css']
})
export class BulletinComponent implements OnInit {
  bulletin: Bulletin | null = null;
  loading = false;
  error = '';
  currentUser: Etudiant | null = null;
  notes: Note[] = [];
  notesLoading = false;
  notesError = '';

  constructor(
    private authService: AuthService,
    private bulletinService: BulletinService,
    private noteService: NoteService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadCurrentUser();

    // If we refreshed the page and still have a token but no user in memory, fetch it.
    if (!this.currentUser && this.authService.getAccessToken()) {
      this.authService.me().subscribe({
        next: (user) => {
          this.currentUser = this.normalizeUser(user);
          this.loadBulletin();
          this.loadNotes();
        },
        error: () => {
          this.error = 'Erreur d\'authentification';
        }
      });
    }
  }

  loadCurrentUser(): void {
    this.authService.currentUser$.subscribe(user => {
      const roleName = typeof user?.role === 'string'
        ? user.role
        : user?.role?.nom;

      if (user && roleName?.toUpperCase() === 'ETUDIANT') {
        this.currentUser = this.normalizeUser(user);
        this.loadBulletin();
        this.loadNotes();
      }
    });
  }

  private normalizeUser(user: Utilisateur | null): Etudiant | null {
    if (!user) return null;
    const id = (user as any).id ?? (user as any).uid;
    return { ...(user as any), id } as Etudiant;
  }

  private loadBulletin(): void {
    if (!this.currentUser?.id) {
      this.error = 'Utilisateur non trouvé';
      return;
    }

    this.loading = true;
    this.bulletinService.getByEtudiant(Number(this.currentUser.id)).subscribe({
      next: (data) => {
        this.bulletin = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Erreur chargement bulletin:', err);
        this.error = 'Aucun bulletin disponible';
        this.loading = false;
      }
    });
  }

  private loadNotes(): void {
    if (!this.currentUser?.id) return;

    this.notesLoading = true;
    this.noteService.findByEtudiant(Number(this.currentUser.id)).subscribe({
      next: (data) => {
        this.notes = data || [];
        this.notesLoading = false;
      },
      error: (err) => {
        console.error('Erreur chargement notes:', err);
        this.notesError = 'Aucune note disponible';
        this.notesLoading = false;
      }
    });
  }

  getStatusLabel(): string {
    return this.bulletin?.approuve ? 'Approuvé' : 'En attente';
  }

  getStatusColor(): string {
    return this.bulletin?.approuve ? 'success' : 'warning';
  }

  goBack(): void {
    this.router.navigate(['/dashboard-etudiant']);
  }

  logout(): void {
    this.authService.logout().subscribe(() => {
      this.router.navigate(['/login']);
    });
  }
}
