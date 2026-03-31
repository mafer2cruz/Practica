package com.practica.backend;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/productos")
@CrossOrigin(origins = "*")
public class ProductoController {

    @Autowired
    private ProductoServicio service;

    @GetMapping
    public List<Producto> listar() {
        return service.listar();
    }

    @PostMapping
    public Producto crear(@RequestBody Producto producto) {
        return service.crear(producto);
    }

    @GetMapping("/{id}")
    public Producto obtener(@PathVariable Integer id) {
        return service.obtener(id);
    }

    @PutMapping("/{id}")
    public Producto actualizar(@PathVariable Integer id, @RequestBody Producto producto) {
        return service.actualizar(id, producto);
    }

    @DeleteMapping("/{id}")
    public void eliminar(@PathVariable Integer id) {
        service.eliminar(id);
    }

    // Activar / desactivar
    @PatchMapping("/{id}/activar")
    public Producto activar(@PathVariable Integer id) {
        return service.activar(id);
    }

    //Ajustar inventario
    @PostMapping("/{id}/ajustar")
    public Producto ajustar(@PathVariable Integer id, @RequestBody Integer cantidad) {
        return service.ajustarInventario(id, cantidad);
    }
}