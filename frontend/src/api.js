import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api/medicines',
});

export const fetchMedicines = (search = '', filter = 'all') =>
  API.get('/', { params: { search, filter } });

export const addMedicine = (data) => API.post('/', data);

export const updateMedicine = (id, data) => API.put(`/${id}`, data);

export const deleteMedicine = (id) => API.delete(`/${id}`);
