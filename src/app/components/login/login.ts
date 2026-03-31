import { Component, EventEmitter, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  @Output() loginExitoso = new EventEmitter<void>();

  usuario = '';
  password = '';
  error = false;
  mensajeError = ''; // Variable para el texto del error

  login() {
    // Validación básica de campos vacíos (Requisito de Validaciones)
    if (!this.usuario || !this.password) {
      this.error = true;
      this.mensajeError = 'Por favor, completa todos los campos.';
      return;
    }

    // Login 
    if (this.usuario === 'admin' && this.password === '1234') {
      this.error = false;
      this.loginExitoso.emit();
    } else {
      this.error = true;
      this.mensajeError = 'Usuario o contraseña incorrectos. Inténtalo de nuevo.';
      // Limpiar la contraseña si falla
      this.password = '';
    }
  }
}