import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Bulletin } from '../Models/bulletin.model';

@Injectable({
  providedIn: 'root'
})
export class BulletinService {
  private apiUrl = 'http://localhost:8085/api/bulletins';

  constructor(private http: HttpClient) {}

  findAll(): Observable<Bulletin[]> {
    return this.http.get<Bulletin[]>(this.apiUrl)
      .pipe(catchError(this.handleError));
  }

  getByEtudiant(etudiantId: number): Observable<Bulletin> {
    return this.http.get<Bulletin>(`${this.apiUrl}/etudiant/${etudiantId}`)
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
