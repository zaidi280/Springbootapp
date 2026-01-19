import { Component, OnInit, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { CoursService } from '../../../Services/cours.service';
import { AuthService } from '../authentification/auth.service';
import { InscriptionService } from '../../../Services/inscription.service';
import { NoteService } from '../../../Services/note.service';
import { Cours } from '../../../Models/cours.model';
import { Etudiant } from '../../../Models/etudiant.model';
import { Note } from '../../../Models/note.model';
import { AddNoteDialogComponent } from '../add-note-dialog/add-note-dialog.component';

@Component({
  selector: 'app-detail-cour-formateur',
  templateUrl: './detail-cour-formateur.component.html',
  styleUrls: ['./detail-cour-formateur.component.css']
})
export class DetailCourFormateurComponent implements OnInit, AfterViewInit {
  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;
  
  cours: Cours | null = null;
  loading = true;
  error = '';
  currentUser: any = null;
  selectedTab = 0;
  
  // File upload
  selectedFiles: File[] = [];
  uploadedFiles: Array<{name: string, url: string, type: string, uploadDate: Date}> = [];
  uploading = false;

  // Participants
  participants: Etudiant[] = [];
  loadingParticipants = false;
  participantsError = '';
  
  // Notes
  courseNotes: Note[] = [];
  notesMap: Map<number, Note> = new Map();
  loadingNotes = false;
  notesError = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private coursService: CoursService,
    private authService: AuthService,
    private inscriptionService: InscriptionService,
    private noteService: NoteService,
    private dialog: MatDialog,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    this.loadCurrentUser();
    this.loadCours();
  }

  ngAfterViewInit(): void {
    console.log('DetailCourFormateurComponent initialized');
    console.log('fileInput ref:', this.fileInput);
  }

  loadCurrentUser(): void {
    this.authService.currentUser$.subscribe(user => {
      if (user) {
        this.currentUser = user;
      }
    });
  }

  loadCours(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.error = 'ID du cours manquant';
      this.loading = false;
      return;
    }

    this.coursService.findById(+id).subscribe({
      next: (data) => {
        this.cours = data;
        this.loading = false;
        // Load existing files from contenu if available
        if (this.cours.contenu && this.cours.contenu.length > 0) {
          this.uploadedFiles = this.cours.contenu.map((entry) => {
            const isPath = entry.includes('/');
            const storedName = isPath ? (entry.split('/').pop() || entry) : entry;
            const url = isPath ? `http://localhost:8085/${entry}` : `http://localhost:8085/uploads/cours/${encodeURIComponent(entry)}`;
            return {
              name: storedName,
              url,
              type: 'pdf',
              uploadDate: new Date()
            };
          });
        }
      },
      error: (err) => {
        this.error = 'Erreur lors du chargement du cours';
        this.loading = false;
        console.error(err);
      }
    });
  }

  onFileSelected(event?: any): void {
    console.log('onFileSelected called with event:', event);
    
    // Get files from event or from fileInput directly
    let files: FileList | null = null;
    
    if (event?.target?.files) {
      files = event.target.files;
      console.log('Files from event.target:', files);
    } else if (this.fileInput?.nativeElement?.files) {
      files = this.fileInput.nativeElement.files;
      console.log('Files from fileInput nativeElement:', files);
    }

    if (!files || files.length === 0) {
      console.warn('No files selected');
      return;
    }

    console.log(`Total files selected: ${files.length}`);

    const validFiles: File[] = [];
    const invalidFiles: string[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      console.log(`Validating file ${i + 1}: ${file.name} (${file.type}, ${file.size} bytes)`);

      // Validate file type
      if (file.type !== 'application/pdf') {
        invalidFiles.push(`${file.name} (Type: ${file.type || 'inconnu'})`);
        console.warn(`Rejected: ${file.name} - wrong type: ${file.type}`);
        continue;
      }

      // Validate file size (max 10MB)
      const maxSize = 10 * 1024 * 1024;
      if (file.size > maxSize) {
        invalidFiles.push(`${file.name} (Taille: ${(file.size / 1024 / 1024).toFixed(2)}MB > 10MB)`);
        console.warn(`Rejected: ${file.name} - too large: ${file.size} bytes`);
        continue;
      }

      // Validate file is not empty
      if (file.size === 0) {
        invalidFiles.push(`${file.name} (Fichier vide)`);
        console.warn(`Rejected: ${file.name} - file is empty`);
        continue;
      }

      validFiles.push(file);
      console.log(`✓ Accepted: ${file.name}`);
    }

    this.selectedFiles = validFiles;
    console.log('Selected files after validation:', this.selectedFiles);

    if (validFiles.length > 0) {
      console.log(`${validFiles.length} file(s) selected and validated`);
    }

    if (invalidFiles.length > 0) {
      alert(`Fichiers rejetés:\n${invalidFiles.join('\n')}\n\nSeuls les fichiers PDF de moins de 10MB sont acceptés`);
    }
  }

  openFileInput(): void {
    console.log('Opening file input...');
    this.fileInput?.nativeElement?.click();
  }

  uploadFiles(): void {
    console.log('uploadFiles called');
    console.log('Selected files:', this.selectedFiles);
    console.log('Course ID:', this.cours?.id);

    if (this.selectedFiles.length === 0) {
      console.warn('No files selected');
      alert('Veuillez sélectionner au moins un fichier');
      return;
    }

    if (!this.cours?.id) {
      console.error('Course ID missing');
      alert('Le cours n\'a pas pu être chargé correctement');
      return;
    }

    this.uploading = true;
    let uploadCount = 0;
    let successCount = 0;
    let errorMessages: string[] = [];

    console.log(`Starting upload of ${this.selectedFiles.length} files for course ${this.cours.id}`);

    // Upload each file one by one
    this.selectedFiles.forEach((file, index) => {
      console.log(`[${index + 1}/${this.selectedFiles.length}] Uploading: ${file.name} (${file.size} bytes)`);

      const beforeSet = new Set(this.cours?.contenu || []);
      this.coursService.uploadFile(this.cours!.id!, file).subscribe({
        next: (updatedCours) => {
          successCount++;
          console.log(`✓ File ${file.name} uploaded successfully`);
          console.log('Updated Cours:', updatedCours);
          
          // Update cours with the response from backend
          this.cours = updatedCours;
          
          // Find the newly added path in cours.contenu (difference from beforeSet)
          const newEntry = (this.cours.contenu || []).find(e => !beforeSet.has(e));
          if (newEntry) {
            const isPath = newEntry.includes('/');
            const storedName = isPath ? (newEntry.split('/').pop() || newEntry) : newEntry;
            const url = isPath ? `http://localhost:8085/${newEntry}` : `http://localhost:8085/uploads/cours/${encodeURIComponent(newEntry)}`;
            this.uploadedFiles.push({
              name: file.name, // display original name
              url,
              type: 'pdf',
              uploadDate: new Date()
            });
          }
          
          console.log('Updated uploadedFiles:', this.uploadedFiles);
          
          // Check if all files are uploaded
          uploadCount++;
          if (uploadCount === this.selectedFiles.length) {
            this.finishUpload(successCount, errorMessages);
          }
        },
        error: (err) => {
          uploadCount++;
          const errorMsg = err?.message || `Erreur lors du téléchargement de ${file.name}`;
          errorMessages.push(`${file.name}: ${errorMsg}`);
          console.error(`✗ Error uploading file ${file.name}:`, err);
          console.error('Full error details:', err);
          
          if (uploadCount === this.selectedFiles.length) {
            this.finishUpload(successCount, errorMessages);
          }
        }
      });
    });
  }

  private finishUpload(successCount: number, errorMessages: string[]): void {
    console.log('finishUpload called', { successCount, errorCount: errorMessages.length });

    this.uploading = false;

    if (successCount > 0) {
      const message = `✓ ${successCount} fichier(s) téléchargé(s) avec succès`;
      console.log(message);
      alert(message);
    }

    if (errorMessages.length > 0) {
      const fullMessage = `Erreurs lors du téléchargement:\n${errorMessages.join('\n')}`;
      console.error('Upload errors:', errorMessages);
      alert(fullMessage);
    }

    // Reset file input
    if (this.fileInput?.nativeElement) {
      this.fileInput.nativeElement.value = '';
    }
    this.selectedFiles = [];

    console.log(`Upload completed: ${successCount} successful, ${errorMessages.length} failed`);
  }

  removeFile(index: number): void {
    this.uploadedFiles.splice(index, 1);
    
    // Update cours contenu
    if (this.cours) {
      this.cours.contenu?.splice(index, 1);
      
      // Update backend
      this.coursService.update(this.cours.id!, this.cours).subscribe({
        next: () => {
          console.log('File removed from cours');
        },
        error: (err) => {
          console.error('Error removing file:', err);
        }
      });
    }
  }

  downloadFile(file: any): void {
    // If URL is provided, use it directly
    if (file?.url && (file.url.startsWith('http://') || file.url.startsWith('https://'))) {
      this.http.get(file.url, { responseType: 'blob' }).subscribe({
        next: (blob: Blob) => {
          const url = window.URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = file.name || 'document.pdf';
          link.click();
          window.URL.revokeObjectURL(url);
          console.log('Fichier téléchargé via URL:', file.name);
        },
        error: (err: any) => {
          console.error('Erreur téléchargement via URL:', err);
          alert('Erreur lors du téléchargement du fichier');
        }
      });
      return;
    }

    const fileName = file.name || file;
    const actualFileName = (fileName || '').split('/').pop() || fileName;
    this.coursService.downloadFile(actualFileName).subscribe({
      next: (blob: Blob) => {
        // Create a blob URL and trigger download
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = actualFileName;
        link.click();
        window.URL.revokeObjectURL(url);
        console.log('Fichier téléchargé:', actualFileName);
      },
      error: (err: any) => {
        console.error('Erreur téléchargement:', err);
        alert('Erreur lors du téléchargement du fichier');
      }
    });
  }

  retour(): void {
    this.router.navigate(['/mes-cour-formateur']);
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  changeTab(index: number): void {
    this.selectedTab = index;
    console.log('Tab changed to:', index, 'Participants count:', this.participants.length, 'Course ID:', this.cours?.id);
    
    // Load participants when switching to participants tab
    if (index === 1 && this.participants.length === 0 && this.cours?.id) {
      console.log('Loading participants for course:', this.cours.id);
      this.loadParticipants();
      this.loadCourseNotes();
    }
    
    // Load notes when switching to notes tab
    if (index === 2 && this.courseNotes.length === 0 && this.cours?.id) {
      console.log('Loading notes for course:', this.cours.id);
      this.loadCourseNotes();
    }
  }

  loadParticipants(): void {
    if (!this.cours?.id) return;

    this.loadingParticipants = true;
    this.participantsError = '';
    console.log('Starting to load participants for course ID:', this.cours.id);

    this.inscriptionService.findEtudiantsByCoursId(this.cours.id).subscribe({
      next: (etudiants) => {
        console.log('Participants loaded:', etudiants);
        this.participants = etudiants as Etudiant[];
        this.loadingParticipants = false;
        console.log('Participants array updated, length:', this.participants.length);
      },
      error: (err) => {
        this.participantsError = 'Erreur lors du chargement des participants';
        this.loadingParticipants = false;
        console.error('Error loading participants:', err);
      }
    });
  }

  getInitials(prenom?: string, nom?: string): string {
    const p = prenom?.charAt(0)?.toUpperCase() || '';
    const n = nom?.charAt(0)?.toUpperCase() || '';
    return `${p}${n}`;
  }

  loadCourseNotes(): void {
    if (!this.cours?.id) return;

    this.loadingNotes = true;
    this.notesError = '';

    this.noteService.findByCoursId(this.cours.id).subscribe({
      next: (notes) => {
        this.courseNotes = notes;
        // Create a map of student ID to note for quick lookup
        this.notesMap.clear();
        notes.forEach(note => {
          if (note.etudiant?.id) {
            this.notesMap.set(note.etudiant.id, note);
          }
        });
        this.loadingNotes = false;
        console.log('Notes loaded:', notes);
      },
      error: (err) => {
        this.notesError = 'Erreur lors du chargement des notes';
        this.loadingNotes = false;
        console.error('Error loading notes:', err);
      }
    });
  }

  getStudentNote(etudiantId?: number): Note | undefined {
    if (!etudiantId) return undefined;
    return this.notesMap.get(etudiantId);
  }

  hasNote(etudiantId?: number): boolean {
    if (!etudiantId) return false;
    return this.notesMap.has(etudiantId);
  }

  openAddNoteDialog(etudiant: Etudiant): void {
    if (!this.cours?.id) return;

    const dialogRef = this.dialog.open(AddNoteDialogComponent, {
      width: '500px',
      data: {
        etudiant: etudiant,
        coursId: this.cours.id,
        existingNote: undefined,
        isEdit: false
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        console.log('Note ajoutée:', result);
        this.loadCourseNotes(); // Reload notes after adding
      }
    });
  }

  openEditNoteDialog(etudiant: Etudiant): void {
    if (!this.cours?.id) return;
    
    const existingNote = this.getStudentNote(etudiant.id);
    if (!existingNote) return;

    const dialogRef = this.dialog.open(AddNoteDialogComponent, {
      width: '500px',
      data: {
        etudiant: etudiant,
        coursId: this.cours.id,
        existingNote: existingNote,
        isEdit: true
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        console.log('Note modifiée:', result);
        this.loadCourseNotes(); // Reload notes after updating
      }
    });
  }
}
