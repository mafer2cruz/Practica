package com.practica.backend;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ProductoRepositorio extends JpaRepository<Producto, Integer> {
    Optional<Producto> findByNombre(String nombre);
}