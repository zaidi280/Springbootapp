import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Inscription } from '../Models/inscription.model';

@Injectable({
  providedIn: 'root'
})
export class InscriptionService {
  private apiUrl = 'http://localhost:8085/api/inscriptions';

  constructor(private http: HttpClient) {}

  findAll(): Observable<Inscription[]> {
    return this.http.get<Inscription[]>(this.apiUrl)
      .pipe(catchError(this.handleError));
  }

  findById(id: number): Observable<Inscription> {
    return this.http.get<Inscription>(`${this.apiUrl}/${id}`)
      .pipe(catchError(this.handleError));
  }

  findByCours(coursId: number): Observable<Inscription[]> {
    return this.http.get<Inscription[]>(`${this.apiUrl}/cours/${coursId}`)
      .pipe(catchError(this.handleError));
  }

  findEtudiantsByCoursId(coursId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/cours/${coursId}/etudiants`)
      .pipe(catchError(this.handleError));
  }

  create(inscription: Inscription): Observable<Inscription> {
    return this.http.post<Inscription>(this.apiUrl, inscription)
      .pipe(catchError(this.handleError));
  }

  update(id: number, inscription: Inscription): Observable<Inscription> {
    return this.http.put<Inscription>(`${this.apiUrl}/${id}`, inscription)
      .pipe(catchError(this.handleError));
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`)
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
