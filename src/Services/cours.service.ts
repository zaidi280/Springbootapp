import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Cours } from '../Models/cours.model';

@Injectable({
  providedIn: 'root'
})
export class CoursService {
  private apiUrl = 'http://localhost:8085/api/cours';

  constructor(private http: HttpClient) { }

  findAll(): Observable<Cours[]> {
    return this.http.get<Cours[]>(this.apiUrl)
      .pipe(catchError(this.handleError));
  }

  findById(id: number): Observable<Cours> {
    return this.http.get<Cours>(`${this.apiUrl}/${id}`)
      .pipe(catchError(this.handleError));
  }

  // New: get courses by group id
  findByGroupe(groupeId: number): Observable<Cours[]> {
    return this.http.get<Cours[]>(`${this.apiUrl}/groupe/${groupeId}`)
      .pipe(catchError(this.handleError));
  }

  // New: get courses by formateur id
  findByFormateur(formateurId: number): Observable<Cours[]> {
    return this.http.get<Cours[]>(`${this.apiUrl}/formateur/${formateurId}`)
      .pipe(catchError(this.handleError));
  }

  // Upload single file for a course
  uploadFile(coursId: number, file: File): Observable<Cours> {
    // Validate file
    if (!file) {
      return throwError(() => new Error('Aucun fichier sélectionné'));
    }

    if (file.size === 0) {
      return throwError(() => new Error('Le fichier est vide'));
    }

    // Validate file type (PDF only)
    if (!file.type || file.type !== 'application/pdf') {
      return throwError(() => new Error('Seuls les fichiers PDF sont acceptés'));
    }

    // Validate file size (max 10MB)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      return throwError(() => new Error('Le fichier dépasse 10MB'));
    }

    const formData = new FormData();
    formData.append('file', file);

    console.log(`Uploading file: ${file.name}, Size: ${file.size}, Type: ${file.type}`);

    return this.http.post<Cours>(`${this.apiUrl}/${coursId}/upload`, formData)
      .pipe(
        catchError(error => {
          console.error('Upload error:', error);
          if (error.status === 0) {
            // Network/CORS/server down or request blocked (e.g., too large)
            return throwError(() => new Error('Connexion au serveur impossible (CORS, serveur arrêté, ou fichier trop volumineux).'));
          } else if (error.status === 400) {
            return throwError(() => new Error('Fichier invalide ou non accepté par le serveur'));
          } else if (error.status === 404) {
            return throwError(() => new Error('Cours introuvable'));
          } else if (error.status === 413) {
            return throwError(() => new Error('Le fichier dépasse la limite autorisée par le serveur'));
          } else if (error.status === 500) {
            return throwError(() => new Error('Erreur serveur lors du téléchargement'));
          }
          return this.handleError(error);
        })
      );
  }

  // Download file from course
  downloadFile(fileName: string): Observable<Blob> {
    const encodedFileName = encodeURIComponent(fileName);
    const url = `http://localhost:8085/uploads/cours/${encodedFileName}`;
    return this.http.get(url, {
      responseType: 'blob'
    }).pipe(catchError(this.handleError));
  }

  create(cours: Cours): Observable<Cours> {
    return this.http.post<Cours>(this.apiUrl, cours)
      .pipe(catchError(this.handleError));
  }

  update(id: number, cours: Cours): Observable<Cours> {
    return this.http.put<Cours>(`${this.apiUrl}/${id}`, cours)
      .pipe(catchError(this.handleError));
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`)
      .pipe(catchError(this.handleError));
  }

  existsById(id: number): Observable<boolean> {
    return this.http.get<boolean>(`${this.apiUrl}/${id}/exists`)
      .pipe(catchError(this.handleError));
  }

  private handleError(error: HttpErrorResponse) {
    let errorMessage = 'Une erreur est survenue';
    if (error.error instanceof ErrorEvent) {
      errorMessage = `Erreur: ${error.error.message}`;
    } else {
      errorMessage = `Code d'erreur: ${error.status}\nMessage: ${error.message}`;
    }
    console.error(errorMessage);
    return throwError(() => new Error(errorMessage));
  }
}
