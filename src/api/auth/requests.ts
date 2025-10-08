import axiosInstance, { tokenUtils } from "../axios";
import { AxiosError } from "axios";
import { LoginCredentials, LoginResponse } from "@/types/auth";
import { ErrorResponse } from "@/types/error";

export const login = async ({email, password }: LoginCredentials): Promise<void> => {
    try {
        const response = await axiosInstance.post(
            '/api/auth/login',
            { email, password }
        );

        // Only proceed if we have a valid token
        if (response.data?.token) {
            const { token } = response.data
            // Set token in local storage for axios
            tokenUtils.setToken(token);
            // Set token for middleware auth
            document.cookie = `frontendToken=${token}; path=/; max-age=${60*60*24*7}; SameSite=Lax`;
            return;
        }
        throw new Error('Invalid response from server');
    } catch (error) {
        const axiosError = error as AxiosError<ErrorResponse>;
        if (axiosError.response?.status === 401) {
          throw new Error('Invalid email or password');
        }
          throw new Error(axiosError.response?.data?.message || 'Login failed');
    }
}
