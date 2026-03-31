package com.practica.backend;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ProductoServicio {

    @Autowired
    private ProductoRepositorio repo;

    public List<Producto> listar() {
        return repo.findAll();
    }

   public Producto crear(Producto p) {

    if (p.getNombre() == null || p.getNombre().isEmpty()) {
        throw new RuntimeException("Nombre obligatorio");
    }

    if (p.getPrecio() <= 0) {
        throw new RuntimeException("El precio debe ser mayor a 0");
    }

    if (p.getExistencias() < 0) {
        throw new RuntimeException("Existencias no pueden ser negativas");
    }

    if (repo.findByNombre(p.getNombre()).isPresent()) {
        throw new RuntimeException("El nombre ya existe");
    }

    return repo.save(p);
}

    public Producto obtener(Integer id) {
        return repo.findById(id).orElseThrow(() -> new RuntimeException("No encontrado"));
    }

    //Actualizar
    // Asegúrate de que el nombre coincida con tu variable (ej. private ProductoRepository repositorio;)
public Producto actualizar(Integer id, Producto detalles) {
    // 1. Buscar el producto por ID
    Producto producto = repo.findById(id)
            .orElseThrow(() -> new RuntimeException("No existe el producto con ID: " + id));

    // 2. VALIDACIÓN INTELIGENTE:
    // Buscamos si hay OTRO producto con ese nombre
    repo.findByNombre(detalles.getNombre()).ifPresent(existente -> {
        // Si el ID del que tiene ese nombre es DISTINTO al que estoy editando...
        if (!existente.getId().equals(id)) {
            throw new RuntimeException("El nombre ya existe"); // Aquí sí es un error real
        }
    });

    // 3. Actualizar campos
    producto.setNombre(detalles.getNombre());
    producto.setMarca(detalles.getMarca());
    producto.setCategoria(detalles.getCategoria());
    producto.setPrecio(detalles.getPrecio());
    producto.setExistencias(detalles.getExistencias());
    producto.setActivo(detalles.getActivo());

    return repo.save(producto);
}
    //Eliminar un producto
    public void eliminar(Integer id) {
        repo.deleteById(id);
    }

    // Activar / desactivar
    public Producto activar(Integer id) {
        Producto p = obtener(id);
        p.setActivo(!p.getActivo());
        return repo.save(p);
    }

    //Ajustar inventario
    public Producto ajustarInventario(Integer id, Integer cantidad) {
        Producto p = obtener(id);

        if (p.getExistencias() + cantidad < 0) {
            throw new RuntimeException("No puedes dejar existencias negativas");
        }

        p.setExistencias(p.getExistencias() + cantidad);
        return repo.save(p);
    }
}