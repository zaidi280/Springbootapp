import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CoursService } from '../../../Services/cours.service';
import { InscriptionService } from '../../../Services/inscription.service';
import { NoteService } from '../../../Services/note.service';
import { AuthService } from '../authentification/auth.service';
import { EtudiantService } from '../../../Services/etudiant.service';
import { HttpClient } from '@angular/common/http';
import { Cours } from '../../../Models/cours.model';
import { Note } from '../../../Models/note.model';
import { Etudiant } from '../../../Models/etudiant.model';
import { Utilisateur } from '../../../Models/utilisateur.model';

@Component({
  selector: 'app-cour-detail',
  templateUrl: './cour-detail.component.html',
  styleUrls: ['./cour-detail.component.css']
})
export class CourDetailComponent implements OnInit {
  cours?: Cours;
  loading = false;
  error = '';
  isInscrit = false;
  currentUser: Etudiant | null = null;
  selectedTab = 0;

  // Notes tab
  studentNote?: Note;
  loadingNote = false;
  noteError = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private coursService: CoursService,
    private inscriptionService: InscriptionService,
    private noteService: NoteService,
    private authService: AuthService,
    private etudiantService: EtudiantService,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    this.loadCurrentUser();
    this.loadCours();
  }

  loadCours(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) {
      this.error = 'Identifiant cours invalide';
      return;
    }
    this.loading = true;
    this.coursService.findById(id).subscribe({
      next: (data) => {
        this.cours = data;
        this.loading = false;
        this.checkInscription();
      },
      error: (err) => {
        this.error = 'Cours introuvable';
        this.loading = false;
        console.error('Erreur chargement cours', err);
      }
    });
  }

  loadCurrentUser(): void {
    this.authService.currentUser$.subscribe(user => {
      const roleName = typeof user?.role === 'string'
        ? user.role
        : user?.role?.nom;

      if (user && roleName?.toUpperCase() === 'ETUDIANT') {
        const uid = (user as any).uid;
        this.etudiantService.findById(uid).subscribe({
          next: (fullStudent) => {
            this.currentUser = fullStudent;
            this.checkInscription();
          },
          error: () => {
            this.currentUser = this.normalizeUser(user);
            this.checkInscription();
          }
        });
      }
    });
  }

  private normalizeUser(user: Utilisateur | null): Etudiant | null {
    if (!user) return null;
    const id = (user as any).id ?? (user as any).uid;
    return { ...(user as any), id } as Etudiant;
  }

  private checkInscription(): void {
    if (!this.cours?.id || !this.currentUser?.id) return;

    this.inscriptionService.findAll().subscribe({
      next: (inscriptions) => {
        this.isInscrit = inscriptions.some(i =>
          Number((i.etudiant as any)?.id) === Number(this.currentUser?.id) &&
          Number((i.cours as any)?.id) === Number(this.cours?.id)
        );
      },
      error: (err) => {
        console.error('Erreur vérification inscription', err);
      }
    });
  }

  changeTab(index: number): void {
    this.selectedTab = index;
    console.log('Tab changed to:', index);
    // Load student's note when switching to Notes tab (index 1)
    if (index === 1 && this.cours?.id && this.currentUser?.id) {
      this.loadStudentNote();
    }
  }

  loadStudentNote(): void {
    if (!this.cours?.id || !this.currentUser?.id) {
      this.noteError = 'Informations insuffisantes pour charger la note';
      console.warn('Cannot load note - missing cours ID or current user ID');
      return;
    }

    this.loadingNote = true;
    this.noteError = '';
    
    console.log(`Loading notes for student ${this.currentUser.id} in course ${this.cours.id}`);
    
    this.noteService.findAll().subscribe({
      next: (notes) => {
        console.log('All notes loaded:', notes);
        console.log('Looking for note where etudiant.id =', this.currentUser?.id, 'and cours.id =', this.cours?.id);
        
        // Find the note for this student in this course
        this.studentNote = notes.find(n => {
          const nEtudiantId = Number((n.etudiant as any)?.id);
          const nCoursId = Number((n.cours as any)?.id);
          const currentUserId = Number(this.currentUser?.id);
          const currentCoursId = Number(this.cours?.id);
          
          console.log(`Checking note: etudiant=${nEtudiantId}, cours=${nCoursId}`);
          
          return nEtudiantId === currentUserId && nCoursId === currentCoursId;
        });
        
        console.log('Found note:', this.studentNote);
        
        if (!this.studentNote) {
          this.noteError = 'Aucune note enregistrée pour le moment';
        }
        
        this.loadingNote = false;
      },
      error: (err) => {
        this.noteError = 'Erreur lors du chargement de votre note';
        this.loadingNote = false;
        console.error('Erreur chargement note:', err);
      }
    });
  }

  downloadFile(fileName: string): void {
    const actualFileName = fileName.split('/').pop() || fileName;
    
    this.coursService.downloadFile(actualFileName).subscribe({
      next: (blob) => {
        // Create a blob URL and trigger download
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = actualFileName;
        link.click();
        window.URL.revokeObjectURL(url);
        console.log('Fichier téléchargé:', actualFileName);
      },
      error: (err) => {
        console.error('Erreur téléchargement:', err);
        alert('Erreur lors du téléchargement du fichier');
      }
    });
  }

  getInitials(prenom?: string, nom?: string): string {
    return ((prenom?.[0] || '').toUpperCase() + (nom?.[0] || '').toUpperCase());
  }

  inscrire(): void {
    if (!this.cours?.id) { return; }
    this.router.navigate(['/inscription', this.cours.id]);
  }

  retour(): void {
    this.router.navigate(['/dashboard-etudiant']);
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
