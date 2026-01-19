import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { SeanceCours } from '../Models/seance-cours.model';

@Injectable({ providedIn: 'root' })
export class SeanceCoursService {
  private apiUrl = 'http://localhost:8085/api/seances';

  constructor(private http: HttpClient) {}

  findAll(): Observable<SeanceCours[]> {
    return this.http.get<SeanceCours[]>(this.apiUrl).pipe(catchError(this.handleError));
  }

  findById(id: number): Observable<SeanceCours> {
    return this.http.get<SeanceCours>(`${this.apiUrl}/${id}`).pipe(catchError(this.handleError));
  }

  findByGroupId(groupeId: number): Observable<SeanceCours[]> {
    return this.http.get<SeanceCours[]>(`${this.apiUrl}/groupe/${groupeId}`).pipe(catchError(this.handleError));
  }

  create(seance: SeanceCours): Observable<SeanceCours> {
    return this.http.post<SeanceCours>(this.apiUrl, seance).pipe(catchError(this.handleError));
  }

  update(id: number, seance: SeanceCours): Observable<SeanceCours> {
    return this.http.put<SeanceCours>(`${this.apiUrl}/${id}`, seance).pipe(catchError(this.handleError));
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(catchError(this.handleError));
  }

  private handleError(error: HttpErrorResponse) {
    const msg = error.error instanceof ErrorEvent
      ? `Erreur: ${error.error.message}`
      : `Code d'erreur: ${error.status}\nMessage: ${error.message}`;
    console.error(msg);
    return throwError(() => new Error(msg));
  }
}
