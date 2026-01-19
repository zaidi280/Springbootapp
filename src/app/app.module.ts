import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
// Modules Angular Material
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialogModule } from '@angular/material/dialog';
import { MatNativeDateModule } from '@angular/material/core';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatListModule } from '@angular/material/list';
import { MatMenuModule } from '@angular/material/menu';
import { MatSortModule } from '@angular/material/sort';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatTabsModule } from '@angular/material/tabs';
import { FullCalendarModule } from '@fullcalendar/angular';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { AuthInterceptor } from './Components/authentification/auth.interceptor';
import { HomeComponent } from './Components/home/home.component';
import { LoginComponent } from './Components/authentification/login/login.component';
import { LogoutComponent } from './Components/authentification/logout/logout.component';
import { CoursComponent } from './Components/cours/cours.component';
import { InscriptionComponent } from './Components/inscription/inscription.component';
import { CourDetailComponent } from './Components/cour-detail/cour-detail.component';
import { CalenderComponent } from './Components/calender/calender.component';
import { SpecialiteDetailComponent } from './Components/specialite-detail/specialite-detail.component';
import { DashboardEtudiantComponent } from './Components/dashboard-etudiant/dashboard-etudiant.component';
import { MesCoursComponent } from './Components/mes-cours/mes-cours.component';
import { BulletinComponent } from './Components/bulletin/bulletin.component';
import { MesCourFormateurComponent } from './Components/mes-cour-formateur/mes-cour-formateur.component';
import { DetailCourFormateurComponent } from './Components/detail-cour-formateur/detail-cour-formateur.component';
import { AddNoteDialogComponent } from './Components/add-note-dialog/add-note-dialog.component';

// FullCalendar plugins are provided per-component via calendarOptions (see calender.component.ts).

@NgModule({
  declarations: [
    AppComponent,
    HomeComponent,
    LoginComponent,
    LogoutComponent,
    CoursComponent,
    CourDetailComponent,
    InscriptionComponent,
    CalenderComponent,
    SpecialiteDetailComponent,
    DashboardEtudiantComponent,
    MesCoursComponent,
    BulletinComponent,
    MesCourFormateurComponent,
    DetailCourFormateurComponent,
    AddNoteDialogComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    BrowserAnimationsModule,
    FormsModule,
    ReactiveFormsModule,
    HttpClientModule,
    // Angular Material Modules
    MatButtonModule,
    MatCardModule,
    MatDialogModule,
    MatNativeDateModule,
    MatTableModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSidenavModule,
    MatToolbarModule,
    MatListModule,
    MatMenuModule,
    MatSortModule,
    MatPaginatorModule,
    MatDatepickerModule,
    MatProgressSpinnerModule,
    MatSelectModule,
    MatSnackBarModule,
    MatTooltipModule,
    MatTabsModule,
    FullCalendarModule
  
  ],
  providers: [
    { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true }
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
