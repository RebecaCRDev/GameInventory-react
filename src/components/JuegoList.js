import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { juegoService } from "../services/api";
import { useAuth } from "../context/AuthContext";
import "../styles/JuegoList.css";
import {
  FaTrash,
  FaEdit,
  FaSearch,
  FaSortUp,
  FaSortDown,
  FaSort,
} from "react-icons/fa";

const JuegoList = () => {
  const [juegos, setJuegos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filtro, setFiltro] = useState("activos");
  const [paginaActual, setPaginaActual] = useState(1);
  const [busqueda, setBusqueda] = useState("");
  const [ordenamiento, setOrdenamiento] = useState({
    campo: "id",
    direccion: "desc",
  });
  const [imagenModal, setImagenModal] = useState(null);
  const juegosPorPagina = 10;

  const navigate = useNavigate();
  const { user, logout } = useAuth();

  useEffect(() => {
    cargarJuegos(filtro);
  }, [filtro]);

  const cargarJuegos = async (tipoFiltro = "activos") => {
    try {
      setLoading(true);
      const data = await juegoService.getAll();

      let juegosFiltrados = data;
      if (tipoFiltro === "activos") {
        juegosFiltrados = data.filter((j) => j.estado === 1);
      } else if (tipoFiltro === "inactivos") {
        juegosFiltrados = data.filter((j) => j.estado === 0);
      }

      setJuegos(juegosFiltrados);
      setError(null);
      setPaginaActual(1);
    } catch (err) {
      setError(
        "Error al cargar los juegos. Verifica que el servidor esté corriendo.",
      );
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const juegosFiltrados = juegos.filter((juego) => {
    const searchTerm = busqueda.toLowerCase();
    return (
      juego.titulo.toLowerCase().includes(searchTerm) ||
      (juego.codigo && juego.codigo.toLowerCase().includes(searchTerm)) ||
      juego.plataforma.toLowerCase().includes(searchTerm) ||
      (juego.genero && juego.genero.toLowerCase().includes(searchTerm))
    );
  });

  const juegosOrdenados = [...juegosFiltrados].sort((a, b) => {
    const campo = ordenamiento.campo;
    let valorA = a[campo];
    let valorB = b[campo];

    if (valorA === null || valorA === undefined) valorA = "";
    if (valorB === null || valorB === undefined) valorB = "";

    if (typeof valorA === "string" && typeof valorB === "string") {
      valorA = valorA.toLowerCase();
      valorB = valorB.toLowerCase();
    }

    if (valorA < valorB) {
      return ordenamiento.direccion === "asc" ? -1 : 1;
    }
    if (valorA > valorB) {
      return ordenamiento.direccion === "asc" ? 1 : -1;
    }
    return 0;
  });

  const indiceUltimo = paginaActual * juegosPorPagina;
  const indicePrimero = indiceUltimo - juegosPorPagina;
  const juegosActuales = juegosOrdenados.slice(indicePrimero, indiceUltimo);
  const totalPaginas = Math.ceil(juegosOrdenados.length / juegosPorPagina);

  const handleOrdenar = (campo) => {
    if (ordenamiento.campo === campo) {
      setOrdenamiento({
        campo,
        direccion: ordenamiento.direccion === "asc" ? "desc" : "asc",
      });
    } else {
      setOrdenamiento({ campo, direccion: "asc" });
    }
    setPaginaActual(1);
  };

  const renderIconoOrdenamiento = (campo) => {
    if (ordenamiento.campo !== campo) {
      return <FaSort className="sort-icon inactive" />;
    }
    return ordenamiento.direccion === "asc" ? (
      <FaSortUp className="sort-icon active" />
    ) : (
      <FaSortDown className="sort-icon active" />
    );
  };

  const handleBusquedaChange = (e) => {
    setBusqueda(e.target.value);
    setPaginaActual(1);
  };

  const limpiarBusqueda = () => {
    setBusqueda("");
    setPaginaActual(1);
  };

  const handleDelete = async (id, titulo) => {
    if (
      window.confirm(
        `¿Estás seguro de eliminar "${titulo}"? Esta acción no se puede deshacer.`,
      )
    ) {
      try {
        await juegoService.delete(id);
        await cargarJuegos(filtro);
        alert("Juego eliminado correctamente");
      } catch (err) {
        alert("Error al eliminar el juego");
        console.error(err);
      }
    }
  };

  const handleToggleEstado = async (id) => {
    try {
      await juegoService.toggleEstado(id);
      await cargarJuegos(filtro);
    } catch (err) {
      alert("Error al cambiar el estado del juego");
      console.error(err);
    }
  };

  const handleEdit = (id) => {
    navigate(`/editar/${id}`);
  };

  const handleNuevo = () => {
    navigate("/nuevo");
  };

  const handleLogout = () => {
    if (window.confirm("¿Estás seguro de cerrar sesión?")) {
      logout();
    }
  };

  const abrirImagenModal = (imagen) => {
    setImagenModal(imagen);
  };

  const cerrarImagenModal = () => {
    setImagenModal(null);
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Cargando juegos...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <h2>⚠️ Error</h2>
        <p>{error}</p>
        <button
          onClick={() => cargarJuegos(filtro)}
          className="btn btn-primary"
        >
          Reintentar
        </button>
      </div>
    );
  }

  return (
    <div className="juego-list-container">
      <div className="header">
        <div className="header-left">
          <h1>🎮 GameInventory</h1>
          <div className="user-info">
            <span className="user-name">👤 {user?.nombre}</span>
            {user?.rol === "admin" && <span className="user-badge">Admin</span>}
          </div>
        </div>
        <div className="header-actions">
          <div className="filter-buttons">
            <button
              onClick={() => setFiltro("activos")}
              className={`btn btn-filter ${filtro === "activos" ? "active" : ""}`}
            >
              ✅ Activos
            </button>
            <button
              onClick={() => setFiltro("inactivos")}
              className={`btn btn-filter ${filtro === "inactivos" ? "active" : ""}`}
            >
              ❌ Inactivos
            </button>
            <button
              onClick={() => setFiltro("todos")}
              className={`btn btn-filter ${filtro === "todos" ? "active" : ""}`}
            >
              📋 Todos
            </button>
          </div>
          <button onClick={handleNuevo} className="btn btn-primary">
            ➕ Nuevo Juego
          </button>
          <button onClick={handleLogout} className="btn btn-secondary">
            🚪 Cerrar Sesión
          </button>
        </div>
      </div>

      <div className="search-container">
        <div className="search-box">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder="Buscar por título, código, plataforma o género..."
            value={busqueda}
            onChange={handleBusquedaChange}
            className="search-input"
          />
          {busqueda && (
            <button onClick={limpiarBusqueda} className="clear-search">
              ✕
            </button>
          )}
        </div>
        {busqueda && (
          <p className="search-results">
            {juegosOrdenados.length}{" "}
            {juegosOrdenados.length === 1 ? "resultado" : "resultados"}{" "}
            encontrados
          </p>
        )}
      </div>

      {juegos.length === 0 ? (
        <div className="empty-state">
          <p>No hay juegos en el inventario</p>
          <button onClick={handleNuevo} className="btn btn-primary">
            Agregar el primero
          </button>
        </div>
      ) : juegosOrdenados.length === 0 ? (
        <div className="empty-state">
          <p>No se encontraron juegos con "{busqueda}"</p>
          <button onClick={limpiarBusqueda} className="btn btn-secondary">
            Limpiar búsqueda
          </button>
        </div>
      ) : (
        <div className="table-container">
          <table className="juegos-table">
            <thead>
              <tr>
                <th>Imagen</th>
                <th onClick={() => handleOrdenar("id")} className="sortable">
                  ID {renderIconoOrdenamiento("id")}
                </th>
                <th
                  onClick={() => handleOrdenar("codigo")}
                  className="sortable"
                >
                  Código {renderIconoOrdenamiento("codigo")}
                </th>
                <th
                  onClick={() => handleOrdenar("titulo")}
                  className="sortable"
                >
                  Título {renderIconoOrdenamiento("titulo")}
                </th>
                <th
                  onClick={() => handleOrdenar("plataforma")}
                  className="sortable"
                >
                  Plataforma {renderIconoOrdenamiento("plataforma")}
                </th>
                <th
                  onClick={() => handleOrdenar("genero")}
                  className="sortable"
                >
                  Género {renderIconoOrdenamiento("genero")}
                </th>
                <th
                  onClick={() => handleOrdenar("precio")}
                  className="sortable"
                >
                  Precio {renderIconoOrdenamiento("precio")}
                </th>
                <th onClick={() => handleOrdenar("stock")} className="sortable">
                  Stock {renderIconoOrdenamiento("stock")}
                </th>
                <th
                  onClick={() => handleOrdenar("estado")}
                  className="sortable"
                >
                  Estado {renderIconoOrdenamiento("estado")}
                </th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {juegosActuales.map((juego) => (
                <tr
                  key={juego.id}
                  className={juego.estado === 0 ? "inactivo" : ""}
                >
                  <td>
                    {juego.imagen ? (
                      <img
                        src={`http://localhost:8000/static/uploads/${juego.imagen}`}
                        alt={juego.titulo}
                        className="juego-thumbnail"
                        onClick={() =>
                          abrirImagenModal(
                            `http://localhost:8000/static/uploads/${juego.imagen}`,
                          )
                        }
                        title="Clic para ampliar"
                      />
                    ) : (
                      <div className="no-image">Sin imagen</div>
                    )}
                  </td>
                  <td>{juego.id}</td>
                  <td>{juego.codigo || "-"}</td>
                  <td className="titulo">{juego.titulo}</td>
                  <td>{juego.plataforma}</td>
                  <td>{juego.genero || "-"}</td>
                  <td className="precio">{juego.precio.toFixed(2)}€</td>
                  <td className={juego.stock < 10 ? "stock-bajo" : ""}>
                    {juego.stock}
                  </td>
                  <td>
                    <span
                      className={`badge ${juego.estado === 1 ? "badge-activo" : "badge-inactivo"}`}
                    >
                      {juego.estado === 1 ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                  <td className="acciones">
                    <button
                      onClick={() => handleEdit(juego.id)}
                      className="btn btn-small btn-edit"
                      title="Editar"
                    >
                      <FaEdit />
                    </button>
                    <button
                      onClick={() => handleToggleEstado(juego.id)}
                      className={`btn btn-small ${juego.estado === 1 ? "btn-warning" : "btn-success"}`}
                      title={juego.estado === 1 ? "Desactivar" : "Activar"}
                    >
                      {juego.estado === 1 ? "🔴" : "🟢"}
                    </button>
                    <button
                      onClick={() => handleDelete(juego.id, juego.titulo)}
                      className="btn btn-small btn-delete"
                      title="Eliminar"
                    >
                      <FaTrash />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {totalPaginas > 1 && (
            <div className="pagination">
              <button
                onClick={() => setPaginaActual((prev) => Math.max(prev - 1, 1))}
                disabled={paginaActual === 1}
                className="btn btn-small btn-pagination"
              >
                ‹ Anterior
              </button>

              <div className="pagination-numbers">
                {[...Array(totalPaginas)].map((_, index) => (
                  <button
                    key={index + 1}
                    onClick={() => setPaginaActual(index + 1)}
                    className={`btn btn-small btn-pagination ${paginaActual === index + 1 ? "active" : ""}`}
                  >
                    {index + 1}
                  </button>
                ))}
              </div>

              <button
                onClick={() =>
                  setPaginaActual((prev) => Math.min(prev + 1, totalPaginas))
                }
                disabled={paginaActual === totalPaginas}
                className="btn btn-small btn-pagination"
              >
                Siguiente ›
              </button>
            </div>
          )}
        </div>
      )}

      <div className="footer">
        <p>
          Mostrando {juegosOrdenados.length > 0 ? indicePrimero + 1 : 0} -{" "}
          {Math.min(indiceUltimo, juegosOrdenados.length)} de{" "}
          {juegosOrdenados.length} juegos
          {juegos.length !== juegosOrdenados.length &&
            ` (filtrados de ${juegos.length} totales)`}
        </p>
      </div>

      {/* Modal de imagen */}
      {imagenModal && (
        <div className="image-modal" onClick={cerrarImagenModal}>
          <div className="modal-content">
            <span className="close-modal">&times;</span>
            <img
              src={imagenModal}
              alt="Vista ampliada"
              className="modal-image"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default JuegoList;
