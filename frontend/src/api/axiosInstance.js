import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:3000",
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("accessToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log("Axios Interceptor Membawa Token:", token);
    }
    return config;
  },
  (error) => Promise.reject(error),
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    /*if (error.response.status === 401) {
      console.log("Error 401 dideteksi, menghapus token...");
      localStorage.removeItem("accessToken");
      window.location.href = "/login";
    }*/
    return Promise.reject(error);
  },
);

export default api;
