import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { juegoService } from "../services/api";
import "../styles/JuegoForm.css";

const JuegoForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const [formData, setFormData] = useState({
    codigo: "",
    titulo: "",
    plataforma: "",
    genero: "",
    precio: 0,
    stock: 0,
    estado: 1,
    imagen: null,
  });

  const [imagenPreview, setImagenPreview] = useState(null);
  const [imagenActual, setImagenActual] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isEditing) {
      cargarJuego();
    }
  }, [id]);

  const cargarJuego = async () => {
    try {
      setLoading(true);
      const data = await juegoService.getById(id);
      setFormData({
        codigo: data.codigo || "",
        titulo: data.titulo,
        plataforma: data.plataforma,
        genero: data.genero || "",
        precio: data.precio,
        stock: data.stock,
        estado: data.estado,
        imagen: null,
      });

      // Mostrar imagen actual si existe
      if (data.imagen) {
        setImagenActual(data.imagen);
        setImagenPreview(`https://gameinventory-api.onrender.com/uploads/juegos/${data.imagen}`);
      }

      setError(null);
    } catch (err) {
      setError("Error al cargar el juego");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "number" ? parseFloat(value) || 0 : value,
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validar tipo de archivo
      if (!file.type.startsWith("image/")) {
        setError("Por favor selecciona un archivo de imagen vÃ¡lido");
        return;
      }

      // Validar tamaÃ±o (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setError("La imagen no debe superar los 5MB");
        return;
      }

      setFormData((prev) => ({
        ...prev,
        imagen: file,
      }));

      // Crear preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagenPreview(reader.result);
      };
      reader.readAsDataURL(file);
      setError(null);
    }
  };

  const eliminarImagen = () => {
    setFormData((prev) => ({
      ...prev,
      imagen: null,
    }));
    setImagenPreview(
      imagenActual
        ? `https://gameinventory-api.onrender.com/uploads/juegos/${imagenActual}`
        : null,
    );
    document.getElementById("imagen").value = "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.titulo.trim()) {
      setError("El tÃ­tulo es obligatorio");
      return;
    }
    if (!formData.plataforma.trim()) {
      setError("La plataforma es obligatoria");
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const dataToSend = {
        ...formData,
        codigo: formData.codigo.trim() || null,
        genero: formData.genero.trim() || null,
      };

      if (isEditing) {
        await juegoService.update(id, dataToSend);
        alert("Juego actualizado correctamente");
      } else {
        await juegoService.create(dataToSend);
        alert("Juego creado correctamente");
      }

      navigate("/");
    } catch (err) {
      const errorMsg = err.response?.data?.error || "Error al guardar el juego";
      setError(errorMsg);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate("/");
  };

  if (loading && isEditing && !formData.titulo) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Cargando juego...</p>
      </div>
    );
  }

  return (
    <div className="juego-form-container">
      <div className="form-card">
        <h1>{isEditing ? "âœï¸ Editar Juego" : "âž• Nuevo Juego"}</h1>

        {error && (
          <div className="alert alert-error">
            <p>{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Preview de imagen */}
          {imagenPreview && (
            <div className="image-preview-container">
              <img
                src={imagenPreview}
                alt="Preview"
                className="image-preview"
              />
              <button
                type="button"
                onClick={eliminarImagen}
                className="btn btn-small btn-delete remove-image"
              >
                âœ• Quitar imagen
              </button>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="imagen">
              Imagen del juego <span className="optional">(opcional)</span>
            </label>
            <input
              type="file"
              id="imagen"
              name="imagen"
              accept="image/*"
              onChange={handleImageChange}
              className="file-input"
            />
            <small>Formatos: JPG, PNG, GIF. MÃ¡ximo 5MB.</small>
          </div>

          <div className="form-group">
            <label htmlFor="codigo">
              CÃ³digo SKU <span className="optional">(opcional)</span>
            </label>
            <input
              type="text"
              id="codigo"
              name="codigo"
              value={formData.codigo}
              onChange={handleChange}
              placeholder="Ej: SKU-001"
              maxLength={50}
            />
            <small>Debe ser Ãºnico. DÃ©jalo vacÃ­o si no tienes uno.</small>
          </div>

          <div className="form-group">
            <label htmlFor="titulo">
              TÃ­tulo <span className="required">*</span>
            </label>
            <input
              type="text"
              id="titulo"
              name="titulo"
              value={formData.titulo}
              onChange={handleChange}
              placeholder="Ej: The Legend of Zelda"
              maxLength={200}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="plataforma">
                Plataforma <span className="required">*</span>
              </label>
              <input
                type="text"
                id="plataforma"
                name="plataforma"
                value={formData.plataforma}
                onChange={handleChange}
                placeholder="Ej: PS5, Xbox, PC, Switch"
                maxLength={50}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="genero">
                GÃ©nero <span className="optional">(opcional)</span>
              </label>
              <input
                type="text"
                id="genero"
                name="genero"
                value={formData.genero}
                onChange={handleChange}
                placeholder="Ej: RPG, AcciÃ³n, Aventura"
                maxLength={80}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="precio">Precio (â‚¬)</label>
              <input
                type="number"
                id="precio"
                name="precio"
                value={formData.precio}
                onChange={handleChange}
                min="0"
                step="0.01"
                placeholder="0.00"
              />
            </div>

            <div className="form-group">
              <label htmlFor="stock">Stock</label>
              <input
                type="number"
                id="stock"
                name="stock"
                value={formData.stock}
                onChange={handleChange}
                min="0"
                placeholder="0"
              />
            </div>

            <div className="form-group">
              <label htmlFor="estado">Estado</label>
              <select
                id="estado"
                name="estado"
                value={formData.estado}
                onChange={handleChange}
              >
                <option value={1}>Activo</option>
                <option value={0}>Inactivo</option>
              </select>
            </div>
          </div>

          <div className="form-actions">
            <button
              type="button"
              onClick={handleCancel}
              className="btn btn-secondary"
              disabled={loading}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? "Guardando..." : isEditing ? "Actualizar" : "Crear"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default JuegoForm;
