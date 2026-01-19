import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NoteService } from '../../../Services/note.service';
import { Note } from '../../../Models/note.model';

export interface AddNoteDialogData {
  etudiant: any;
  coursId: number;
  existingNote?: Note;
  isEdit: boolean;
}

@Component({
  selector: 'app-add-note-dialog',
  templateUrl: './add-note-dialog.component.html',
  styleUrls: ['./add-note-dialog.component.css']
})
export class AddNoteDialogComponent implements OnInit {
  noteForm: FormGroup;
  submitting = false;
  error = '';

  constructor(
    public dialogRef: MatDialogRef<AddNoteDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: AddNoteDialogData,
    private fb: FormBuilder,
    private noteService: NoteService
  ) {
    this.noteForm = this.fb.group({
      valeur: ['', [Validators.required, Validators.min(0), Validators.max(20)]],
      commentaire: ['']
    });
  }

  ngOnInit(): void {
    // If editing, populate form with existing note data
    if (this.data.isEdit && this.data.existingNote) {
      this.noteForm.patchValue({
        valeur: this.data.existingNote.valeur,
        commentaire: this.data.existingNote.commentaire || ''
      });
    }
  }

  onSubmit(): void {
    if (this.noteForm.invalid) return;

    this.submitting = true;
    this.error = '';

    const note: Note = {
      valeur: this.noteForm.value.valeur,
      commentaire: this.noteForm.value.commentaire,
      etudiant: { id: this.data.etudiant.id },
      cours: { id: this.data.coursId },
      dateNote: new Date()
    };

    // If editing, use update method, otherwise create new note
    const request = this.data.isEdit && this.data.existingNote?.id
      ? this.noteService.update(this.data.existingNote.id, note)
      : this.noteService.create(note);

    request.subscribe({
      next: (result) => {
        this.submitting = false;
        this.dialogRef.close(result);
      },
      error: (err) => {
        this.error = this.data.isEdit 
          ? 'Erreur lors de la modification de la note'
          : 'Erreur lors de l\'ajout de la note';
        this.submitting = false;
        console.error(err);
      }
    });
  }

  onCancel(): void {
    this.dialogRef.close();
  }
}
