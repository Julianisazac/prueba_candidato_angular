import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { ToolbarModule } from 'primeng/toolbar';
import { TableModule } from 'primeng/table';
import { ToastModule } from 'primeng/toast';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { EntidadesService } from './services/entidades.service';
import { Entidad } from './interfaces/entidad';
import { MessageService, ConfirmationService } from 'primeng/api';

@Component({
  selector: 'app-entidades',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    CardModule,
    ButtonModule,
    TableModule,
    ToastModule,
    ToolbarModule,
    DialogModule,
    InputTextModule,
    ConfirmDialogModule,
  ],
  templateUrl: './entidades.component.html',
  styleUrl: './entidades.component.css',
  providers: [MessageService, ConfirmationService]
})
export default class EntidadesComponent {
  public entidadesService = inject(EntidadesService);
  private fb = inject(FormBuilder);
  private confirmationService = inject(ConfirmationService);

  total = computed(() => this.entidadesService.entidades().length);
  selectedEntidades: Entidad[] = [];
  dialogVisible = signal(false);
  isEditing = signal(false);
  editingId = signal<number | null>(null);

  form: FormGroup = this.fb.group({
    nombre:   ['', [Validators.required, Validators.minLength(3)]],
    nit:      ['', [Validators.required, Validators.minLength(5)]],
    telefono: ['', [Validators.required, Validators.pattern('^[0-9]{7,15}$')]],
    direccion:['', [Validators.required]],
    email:    ['', [Validators.required, Validators.email]],
  });

  openNew() {
    this.form.reset();
    this.isEditing.set(false);
    this.editingId.set(null);
    this.dialogVisible.set(true);
  }

  edit(entidad: Entidad) {
    this.form.patchValue({
      nombre:    entidad.nombre,
      nit:       entidad.nit,
      telefono:  entidad.telefono,
      direccion: entidad.direccion,
      email:     entidad.email,
    });
    this.isEditing.set(true);
    this.editingId.set(entidad.id);
    this.dialogVisible.set(true);
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    if (this.isEditing()) {
      this.entidadesService.update({ id: this.editingId()!, ...this.form.value });
    } else {
      this.entidadesService.create(this.form.value);
    }
    this.dialogVisible.set(false);
  }

  confirmDelete(entidad: Entidad) {
    this.confirmationService.confirm({
      message: `¿Está seguro que desea eliminar la entidad <b>${entidad.nombre}</b>?`,
      header: 'Confirmar eliminación',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Sí, eliminar',
      rejectLabel: 'Cancelar',
      acceptButtonStyleClass: 'p-button-danger',
      accept: () => this.entidadesService.delete(entidad)
    });
  }

  confirmDeleteSelected() {
    if (!this.selectedEntidades.length) return;
    this.confirmationService.confirm({
      message: `¿Está seguro que desea eliminar <b>${this.selectedEntidades.length}</b> entidades seleccionadas?`,
      header: 'Confirmar eliminación múltiple',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Sí, eliminar',
      rejectLabel: 'Cancelar',
      acceptButtonStyleClass: 'p-button-danger',
      accept: () => {
        this.entidadesService.deleteMultiple(this.selectedEntidades);
        this.selectedEntidades = [];
      }
    });
  }

  // Helpers para validaciones en el template
  isInvalid(field: string): boolean {
    const control = this.form.get(field);
    return !!(control && control.invalid && control.touched);
  }

  getError(field: string): string {
    const control = this.form.get(field);
    if (!control || !control.errors || !control.touched) return '';
    if (control.errors['required'])   return 'Este campo es obligatorio.';
    if (control.errors['minlength'])  return `Mínimo ${control.errors['minlength'].requiredLength} caracteres.`;
    if (control.errors['email'])      return 'Ingrese un email válido.';
    if (control.errors['pattern'])    return 'Solo números, entre 7 y 15 dígitos.';
    return 'Campo inválido.';
  }
}