import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, map, tap, of } from 'rxjs';
import { Router } from '@angular/router';
import { Utilisateur } from '../../../Models/utilisateur.model';

interface AuthResponse {
  tokenType?: string;
  accessToken: string;
  expiresIn?: number;
  refreshToken?: string;
  email?: string;
  role?: string;
  redirectPath?: string;
  user?: Utilisateur;
}

interface LoginPayload {
  adresseMail: string;
  password: string;
}

interface RegisterPayload {
  nom: string;
  prenom: string;
  dateNaissance?: string;
  numeroTelephone?: string;
  adresse?: string;
  adresseMail: string;
  password: string;
  role?: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly apiBase = 'http://localhost:8085';
  private readonly authBase = `${this.apiBase}/auth`;
  private readonly accessTokenKey = 'access_token';
  private readonly refreshTokenKey = 'refresh_token';
  private readonly userKey = 'current_user';

  private currentUserSubject = new BehaviorSubject<Utilisateur | null>(this.loadUserFromStorage());
  currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient, private router: Router) {}

  signin(payload: LoginPayload): Observable<AuthResponse> {
    const body = { email: payload.adresseMail, password: payload.password };
    return this.http.post<AuthResponse>(`${this.authBase}/login`, body).pipe(
      tap((res) => this.persistSession(res))
    );
  }

  signup(payload: RegisterPayload): Observable<AuthResponse> {
    const body = {
      nom: payload.nom,
      prenom: payload.prenom,
      email: payload.adresseMail,
      password: payload.password,
      role: payload.role ?? 'ETUDIANT',
      dateNaissance: payload.dateNaissance,
      telephone: payload.numeroTelephone,
      adresse: payload.adresse
    };
    return this.http.post<AuthResponse>(`${this.authBase}/register`, body).pipe(
      tap((res) => this.persistSession(res))
    );
  }

  logout(): Observable<void> {
    // Backend logout endpoint not available; perform client-side logout
    this.clearSession();
    // Navigate to login page
    this.router.navigate(['/login']);
    // Return an observable to keep existing call sites compatible
    return of(void 0);
  }

  refreshAccessToken(): Observable<string> {
    const refreshToken = this.getRefreshToken();
    return this.http.post<AuthResponse>(`${this.authBase}/refresh`, { refreshToken }).pipe(
      tap((res) => this.persistSession(res)),
      map((res) => res.accessToken)
    );
  }

  me(): Observable<Utilisateur> {
    return this.http.get<Utilisateur>(`${this.authBase}/me`).pipe(
      tap((user) => this.persistUser(user))
    );
  }

  isLoggedIn(): boolean {
    return !!this.getAccessToken();
  }

  isAdmin(): boolean {
    const role = this.roleName() ?? this.getRole()?.toUpperCase();
    return role === 'ADMIN';
  }

  isCandidat(): boolean {
    const role = this.roleName() ?? this.getRole()?.toUpperCase();
    return role === 'ETUDIANT';
  }

  isFormateur(): boolean {
    const role = this.roleName() ?? this.getRole()?.toUpperCase();
    return role === 'FORMATEUR';
  }

  getAccessToken(): string | null {
    return localStorage.getItem(this.accessTokenKey);
  }

  getRole(): string | null {
    return localStorage.getItem('role');
  }

  private getRefreshToken(): string | null {
    return localStorage.getItem(this.refreshTokenKey);
  }

  private persistSession(res: AuthResponse) {
    if (res.accessToken) {
      localStorage.setItem(this.accessTokenKey, res.accessToken);
    }
    if (res.refreshToken) {
      localStorage.setItem(this.refreshTokenKey, res.refreshToken);
    }
    if (res.role) {
      localStorage.setItem('role', res.role.toUpperCase());
    }
    this.persistUser(res.user);
  }

  private persistUser(user?: Utilisateur) {
    if (user) {
      localStorage.setItem(this.userKey, JSON.stringify(user));
      const role = this.roleName(user);
      if (role) {
        localStorage.setItem('role', role);
      }
      this.currentUserSubject.next(user);
    } else {
      this.currentUserSubject.next(null);
    }
  }

  private clearSession() {
    localStorage.removeItem(this.accessTokenKey);
    localStorage.removeItem(this.refreshTokenKey);
    localStorage.removeItem(this.userKey);
    localStorage.removeItem('role');
    this.currentUserSubject.next(null);
  }

  private loadUserFromStorage(): Utilisateur | null {
    const raw = localStorage.getItem(this.userKey);
    if (!raw) {
      return null;
    }
    try {
      return JSON.parse(raw) as Utilisateur;
    } catch (err) {
      console.error('Invalid user data in storage', err);
      return null;
    }
  }

  private roleName(user?: Utilisateur): string | undefined {
    const role = (user ?? this.currentUserSubject.value)?.role as any;
    if (!role) {
      return undefined;
    }
    if (typeof role === 'string') {
      return role.toUpperCase();
    }
    if (typeof role === 'object' && role.nom) {
      return (role.nom as string).toUpperCase();
    }
    return undefined;
  }
}
