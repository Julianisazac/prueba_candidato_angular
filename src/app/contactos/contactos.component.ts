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
import { InputTextareaModule } from 'primeng/inputtextarea';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DropdownModule } from 'primeng/dropdown';
import { CalendarModule } from 'primeng/calendar';
import { ContactosService } from './services/contactos.service';
import { EntidadesService } from '../entidades/services/entidades.service';
import { Contacto } from './interfaces/contacto';
import { MessageService, ConfirmationService } from 'primeng/api';

@Component({
  selector: 'app-contactos',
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
    InputTextareaModule,
    ConfirmDialogModule,
    DropdownModule,
    CalendarModule,
  ],
  templateUrl: './contactos.component.html',
  styleUrl: './contactos.component.css',
  providers: [ConfirmationService]
})
export default class ContactosComponent {
  public contactosService = inject(ContactosService);
  public entidadesService = inject(EntidadesService);
  private fb = inject(FormBuilder);
  private confirmationService = inject(ConfirmationService);

  total = computed(() => this.contactosService.contactos().length);
  selectedContactos: Contacto[] = [];
  dialogVisible = signal(false);
  isEditing = signal(false);
  editingId = signal<number | null>(null);

  entidadesOpciones = computed(() =>
    this.entidadesService.entidades().map(e => ({
      label: e.nombre,
      value: e.id
    }))
  );

  form: FormGroup = this.fb.group({
    identificacion:   ['', [Validators.required, Validators.minLength(5)]],
    nombre:           ['', [Validators.required, Validators.minLength(3)]],
    email:            ['', [Validators.required, Validators.email]],
    telefono:         ['', [Validators.required, Validators.pattern('^[0-9]{7,15}$')]],
    direccion:        ['', [Validators.required]],
    notas:            [''],
    entidad_id:       [null, [Validators.required]],
    fecha_nacimiento: [null, [Validators.required]],
    creado_por:       ['', [Validators.required]],
  });

  openNew() {
    this.form.reset();
    this.isEditing.set(false);
    this.editingId.set(null);
    this.dialogVisible.set(true);
  }

  edit(contacto: Contacto) {
    this.form.patchValue({
      identificacion:   contacto.identificacion,
      nombre:           contacto.nombre,
      email:            contacto.email,
      telefono:         contacto.telefono,
      direccion:        contacto.direccion,
      notas:            contacto.notas,
      entidad_id:       contacto.entidad_id,
      fecha_nacimiento: contacto.fecha_nacimiento ? new Date(contacto.fecha_nacimiento) : null,
      creado_por:       contacto.creado_por,
    });
    this.isEditing.set(true);
    this.editingId.set(contacto.id);
    this.dialogVisible.set(true);
  }

  save() {
  if (this.form.invalid) {
    this.form.markAllAsTouched();
    return;
  }
  const formValue = {
    ...this.form.value,
    fecha_nacimiento: this.form.value.fecha_nacimiento
      ? new Date(this.form.value.fecha_nacimiento).toISOString().split('T')[0]
      : null
  };
  if (this.isEditing()) {
    this.contactosService.update({ id: this.editingId()!, ...formValue })
      .subscribe(success => { if (success) this.dialogVisible.set(false); });
  } else {
    this.contactosService.create(formValue)
      .subscribe(success => { if (success) this.dialogVisible.set(false); });
  }
}

  confirmDelete(contacto: Contacto) {
    this.confirmationService.confirm({
      message: `¿Esta seguro que desea eliminar el contacto <b>${contacto.nombre}</b>?`,
      header: 'Confirmar eliminación',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Sí, eliminar',
      rejectLabel: 'Cancelar',
      acceptButtonStyleClass: 'p-button-danger',
      accept: () => this.contactosService.delete(contacto)
    });
  }

  confirmDeleteSelected() {
    if (!this.selectedContactos.length) return;
    this.confirmationService.confirm({
      message: `¿Está seguro que desea eliminar <b>${this.selectedContactos.length}</b> contactos seleccionados?`,
      header: 'Confirmar eliminación múltiple',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Sí, eliminar',
      rejectLabel: 'Cancelar',
      acceptButtonStyleClass: 'p-button-danger',
      accept: () => {
        this.contactosService.deleteMultiple(this.selectedContactos);
        this.selectedContactos = [];
      }
    });
  }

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