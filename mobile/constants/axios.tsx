import axios from "axios";
import * as SecureStore from "expo-secure-store";

// For local development against a backend on your LAN, set:
// EXPO_PUBLIC_API_URL=http://<your-computer-ip>:8080
const baseURL = process.env.EXPO_PUBLIC_API_URL ?? "https://strain-production-587d656b.up.railway.app";
export const api = axios.create({
    baseURL,
    withCredentials: true,
    timeout: 15000
});

api.interceptors.request.use(async (config) => {
    const token = await SecureStore.getItemAsync("token");

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});