import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Specialite } from '../Models/specialite.model';

@Injectable({
  providedIn: 'root'
})
export class SpecialiteService {
  private apiUrl = 'http://localhost:8085/api/specialites';

  constructor(private http: HttpClient) { }

  findAll(): Observable<Specialite[]> {
    return this.http.get<Specialite[]>(this.apiUrl)
      .pipe(catchError(this.handleError));
  }

  findById(id: number): Observable<Specialite> {
    return this.http.get<Specialite>(`${this.apiUrl}/${id}`)
      .pipe(catchError(this.handleError));
  }

  create(specialite: Specialite): Observable<Specialite> {
    return this.http.post<Specialite>(this.apiUrl, specialite)
      .pipe(catchError(this.handleError));
  }

  update(id: number, specialite: Specialite): Observable<Specialite> {
    return this.http.put<Specialite>(`${this.apiUrl}/${id}`, specialite)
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
