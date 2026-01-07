import axios from "axios";

const API_BASE_URL = "http://localhost:8080/api/templates";

export const getTemplates = () => {
  return axios.get(API_BASE_URL);
};

export const createTemplate = (data: any) => {
  return axios.post(API_BASE_URL, data);
};

export const updateTemplate = (id: number, data: any) => {
  return axios.put(`${API_BASE_URL}/${id}`, data);
};

export const deleteTemplate = (id: number) => {
  return axios.delete(`${API_BASE_URL}/${id}`);
};

export const searchTemplates = (title?: string, mode?: string) => {
  return axios.get(`${API_BASE_URL}/search`, {
    params: { title, mode }
  });
};
