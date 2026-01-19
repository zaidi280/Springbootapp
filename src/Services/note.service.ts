import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Note } from '../Models/note.model';

@Injectable({
  providedIn: 'root'
})
export class NoteService {
  private apiUrl = 'http://localhost:8085/api/notes';

  constructor(private http: HttpClient) {}

  findAll(): Observable<Note[]> {
    return this.http.get<Note[]>(this.apiUrl).pipe(catchError(this.handleError));
  }

  findByEtudiant(etudiantId: number): Observable<Note[]> {
    return this.http
      .get<Note[]>(`${this.apiUrl}/etudiant/${etudiantId}`)
      .pipe(catchError(this.handleError));
  }

  findByCoursId(coursId: number): Observable<Note[]> {
    return this.http
      .get<Note[]>(`${this.apiUrl}/cours/${coursId}`)
      .pipe(catchError(this.handleError));
  }

  findById(id: number): Observable<Note> {
    return this.http
      .get<Note>(`${this.apiUrl}/${id}`)
      .pipe(catchError(this.handleError));
  }

  create(note: Note): Observable<Note> {
    return this.http
      .post<Note>(this.apiUrl, note)
      .pipe(catchError(this.handleError));
  }

  update(id: number, note: Note): Observable<Note> {
    return this.http
      .put<Note>(`${this.apiUrl}/${id}`, note)
      .pipe(catchError(this.handleError));
  }

  delete(id: number): Observable<void> {
    return this.http
      .delete<void>(`${this.apiUrl}/${id}`)
      .pipe(catchError(this.handleError));
  }

  private handleError(error: HttpErrorResponse) {
    let message = 'Une erreur est survenue';
    if (error.error instanceof ErrorEvent) {
      message = `Erreur: ${error.error.message}`;
    } else {
      message = `Code d'erreur: ${error.status}\nMessage: ${error.message}`;
    }
    console.error(message);
    return throwError(() => new Error(message));
  }
}
