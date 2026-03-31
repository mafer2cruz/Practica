import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProductoService } from '../../services/producto.service';
import { FormsModule } from '@angular/forms';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-productos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './productos.html',
  styleUrl: './productos.css',
})
export class Productos implements OnInit {
  productos: any[] = [];
  cargando: boolean = false;
  editando: boolean = false;

  // Variables de Paginación y Filtro (Requisitos mínimos)
  filtroNombre: string = '';
  paginaActual: number = 1;
  itemsPorPagina: number = 5;

  nuevo: any = { id: null, nombre: '', marca: '', categoria: '', precio: null, existencias: null, activo: true };

  constructor(private service: ProductoService, private cd: ChangeDetectorRef) {}

  ngOnInit() { this.listar(); }

  // Getter para mostrar solo la página actual
  get productosMostrados() {
    const filtrados = this.productos.filter(p => p.nombre.toLowerCase().includes(this.filtroNombre.toLowerCase()));
    const inicio = (this.paginaActual - 1) * this.itemsPorPagina;
    return filtrados.slice(inicio, inicio + this.itemsPorPagina);
  }

  get totalPaginas() {
    const filtrados = this.productos.filter(p => p.nombre.toLowerCase().includes(this.filtroNombre.toLowerCase()));
    return Math.ceil(filtrados.length / this.itemsPorPagina) || 1;
  }

  listar() {
    this.cargando = true;
    this.service.listar().subscribe({
      next: (data) => {
        this.productos = [...(data as any[])];
        this.cargando = false;
        this.cd.detectChanges();
      },
      error: () => { this.cargando = false; }
    });
  }

  guardar() {
    if (!this.nuevo.nombre || !this.nuevo.categoria) {
      alert("Nombre y Categoría son obligatorios");
      return;
    }

    this.cargando = true;
    const obs = this.editando 
      ? this.service.actualizar(this.nuevo.id, this.nuevo) 
      : this.service.crear(this.nuevo);

   obs.subscribe({
      next: (productoServidor: any) => {
        // 1. Limpiamos el formulario primero
        this.cancelarEdicion();

        // 2. Si estábamos editando, actualizamos el arreglo localmente
        // Esto garantiza que la UI cambie al instante sin esperar el re-render de listar()
        const index = this.productos.findIndex(p => p.id === productoServidor.id);
        if (index !== -1) {
          this.productos[index] = { ...productoServidor };
          // TRUCO CLAVE: Reasignamos el arreglo para que Angular detecte la referencia nueva
          this.productos = [...this.productos]; 
        }

        // 3. Volvemos a listar para asegurar consistencia con la DB
        this.listar();
        
        // 4. Forzamos la detección de cambios manual
        this.cd.detectChanges();
      },
      error: (err) => {
        this.cargando = false;
        alert(err.error?.message || "Error al procesar el producto");
      }
    });
  }

  prepararEdicion(p: any) {
    this.nuevo = { ...p };
    this.editando = true;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelarEdicion() {
    this.nuevo = { id: null, nombre: '', marca: '', categoria: '', precio: null, existencias: null, activo: true };
    this.editando = false;
    this.cargando = false;
  }

  cambiarPagina(n: number) { this.paginaActual += n; }

 eliminar(id: number) {
  Swal.fire({
    title: '¿Estás seguro?',
    text: "Esta acción no se puede deshacer",
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#d33',
    cancelButtonColor: '#3085d6',
    confirmButtonText: 'Sí, eliminar',
    cancelButtonText: 'Cancelar',
    reverseButtons: true
  }).then((result) => {
    if (result.isConfirmed) {
      this.service.eliminar(id).subscribe({
        next: () => {
          this.listar();
          Swal.fire(
            '¡Eliminado!',
            'El producto ha sido borrado.',
            'success'
          );
        },
        error: () => {
          Swal.fire(
            'Error',
            'No se pudo eliminar el producto.',
            'error'
          );
        }
      });
    }
  });
}

  toggleActivo(p: any) {
    const original = p.activo;
    p.activo = !p.activo;
    this.service.actualizar(p.id, p).subscribe({ error: () => p.activo = original });
  }
}