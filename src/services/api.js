import axios from "axios";

const API_BASE_URL = "http://localhost:8000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export const juegoService = {
  getAll: async () => {
    try {
      const response = await api.get("/juegos");
      return response.data;
    } catch (error) {
      console.error("Error al obtener juegos:", error);
      throw error;
    }
  },

  getById: async (id) => {
    try {
      const response = await api.get(`/juegos/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Error al obtener juego ${id}:`, error);
      throw error;
    }
  },

  create: async (juegoData) => {
    try {
      // Crear FormData para enviar archivos
      const formData = new FormData();
      formData.append("titulo", juegoData.titulo);
      formData.append("plataforma", juegoData.plataforma);
      formData.append("precio", juegoData.precio);
      formData.append("stock", juegoData.stock);
      formData.append("estado", juegoData.estado);

      if (juegoData.codigo) formData.append("codigo", juegoData.codigo);
      if (juegoData.genero) formData.append("genero", juegoData.genero);
      if (juegoData.imagen) formData.append("imagen", juegoData.imagen);

      const response = await axios.post(`${API_BASE_URL}/juegos`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      return response.data;
    } catch (error) {
      console.error("Error al crear juego:", error);
      throw error;
    }
  },

  update: async (id, juegoData) => {
    try {
      // Crear FormData para enviar archivos
      const formData = new FormData();
      formData.append("titulo", juegoData.titulo);
      formData.append("plataforma", juegoData.plataforma);
      formData.append("precio", juegoData.precio);
      formData.append("stock", juegoData.stock);
      formData.append("estado", juegoData.estado);

      if (juegoData.codigo) formData.append("codigo", juegoData.codigo);
      if (juegoData.genero) formData.append("genero", juegoData.genero);
      if (juegoData.imagen) formData.append("imagen", juegoData.imagen);

      const response = await axios.put(
        `${API_BASE_URL}/juegos/${id}`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        },
      );
      return response.data;
    } catch (error) {
      console.error(`Error al actualizar juego ${id}:`, error);
      throw error;
    }
  },

  delete: async (id) => {
    try {
      const response = await axios.delete(`http://localhost:8000/juegos/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Error al eliminar juego ${id}:`, error);
      throw error;
    }
  },

  toggleEstado: async (id) => {
    try {
      const response = await axios.patch(
        `http://localhost:8000/juegos/${id}/toggle`,
      );
      return response.data;
    } catch (error) {
      console.error(`Error al cambiar estado del juego ${id}:`, error);
      throw error;
    }
  },
};

export default api;
