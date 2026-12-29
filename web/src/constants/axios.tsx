import axios from "axios";

export const API_BASE_URL: string = (import.meta.env.VITE_API_URL ?? "http://localhost:8080").replace(/\/+$/, "");

export const api = axios.create({
    baseURL: API_BASE_URL,
    withCredentials: true,
    timeout: 15000
});

export const userImageUrl = (avatarPath: string): string => `${API_BASE_URL}/user-images/${avatarPath}`;
