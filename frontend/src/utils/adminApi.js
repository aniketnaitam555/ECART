import axios from "axios";

const adminApi = axios.create({
  baseURL: "http://localhost:3000/api/v1/admin",
  withCredentials: true,
});

adminApi.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default adminApi;