import axios from 'axios';

const BASE_URL = 'http://127.0.0.1:8000';

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const apiService = {
  getTables: async () => {
    try {
      const response = await api.get('/api/schema/tables/');
      return response.data;
    } catch (error) {
      console.error('Error fetching tables:', error);
      throw error;
    }
  },

  getTableColumns: async (tableName) => {
    try {
      const response = await api.get(`/api/schema/tables/${tableName}/columns/`);
      return response.data;
    } catch (error) {
      console.error('Error fetching table columns:', error);
      throw error;
    }
  },

  executeQuery: async (sql) => {
    try {
      const response = await api.post('/api/query/execute/', { sql });
      return response.data;
    } catch (error) {
      console.error('Error executing query:', error);
      throw error;
    }
  }
};

export default apiService;