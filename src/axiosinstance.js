import axios from "axios";

export const BookBaseUrl = axios.create({
  baseURL: "http://localhost:8000/book"
});
