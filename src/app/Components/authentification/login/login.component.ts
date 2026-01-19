// src/app/components/login/login.component.ts

import { Component } from '@angular/core';
import { AuthService } from '../auth.service';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  loginForm: FormGroup;
  loading = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private formBuilder: FormBuilder,
    private snackBar: MatSnackBar
  ) {
    this.loginForm = this.formBuilder.group({
      adresseMail: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]]
    });
  }

  get f() { return this.loginForm.controls; }

  onSubmit() {
    if (this.loginForm.invalid) {
      return;
    }

    this.loading = true;
    const { adresseMail, password } = this.loginForm.value;

    this.authService
      .signin({ adresseMail, password })
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: () => {
          // After login, load full user profile before redirecting
          this.authService.me().subscribe({
            next: (user) => {
              console.log('Login: Full user profile loaded:', user);
              let target = '/cours';
              if (this.authService.isCandidat()) {
                target = '/dashboard-etudiant';
              } else if (this.authService.isFormateur()) {
                target = '/mes-cour-formateur';
              } else if (this.authService.isAdmin()) {
                target = '/cours';
              }
              this.router.navigate([target]);
            },
            error: (err) => {
              console.error('Failed to load user profile:', err);
              // Still redirect even if me() fails, using role from localStorage
              let target = '/cours';
              if (this.authService.isCandidat()) {
                target = '/dashboard-etudiant';
              }
              this.router.navigate([target]);
            }
          });
        },
        error: (err) => {
          console.error('Échec de connexion:', err);
          let message = 'Une erreur est survenue. Veuillez réessayer.';
          if (err.status === 401) {
            message = 'Email ou mot de passe incorrect.';
          } else if (err.status === 403) {
            message = "Votre compte n'est pas encore activé";
          } else if (err.status === 500) {
            message = 'Erreur serveur. Veuillez réessayer plus tard.';
          }
          this.snackBar.open(message, 'Fermer', {
            duration: 4000,
            panelClass: ['error-snackbar'],
            horizontalPosition: 'center',
            verticalPosition: 'top'
          });
        }
      });
  }
}

