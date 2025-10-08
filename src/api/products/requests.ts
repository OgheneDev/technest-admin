import axiosInstance from "../axios";
import { Product } from "@/types/products";

const isSuccess = (status: number) => status >= 200 && status < 300;

export const getProducts = async (): Promise<Product[]> => {
  try {
    const response = await axiosInstance.get("/api/products");
    if (!isSuccess(response.status)) {
      throw new Error("Failed to fetch products");
    }
    const data = response.data?.data ?? response.data;
    // Normalize id field
    return (Array.isArray(data) ? data : []).map((p: any) => ({
      ...p,
      id: p.id ?? p._id,
    }));
  } catch (error) {
    console.error("Error fetching products", error);
    return [];
  }
};

// Create product accepts FormData (files + fields)
export const createProduct = async (form: FormData) => {
  try {
    // ensure FormData is sent as-is (prevent global JSON transform)
    const response = await axiosInstance.post("/api/products/add", form, {
      transformRequest: [(data) => data],
    });
    if (!isSuccess(response.status)) {
      throw new Error("Failed to create product");
    }
    const created = response.data?.data ?? response.data;
    return { ...created, id: created.id ?? created._id };
  } catch (error) {
    console.error("Error creating product:", error);
    throw error;
  }
};

export const deleteProduct = async (id: string) => {
  try {
    const response = await axiosInstance.delete(`/api/products/${id}`);
    if (!isSuccess(response.status)) {
      throw new Error("Failed to delete product");
    }
    return response.data?.data ?? response.data;
  } catch (error) {
    console.error("Error deleting product:", error);
    throw error;
  }
};

// Update product accepts FormData
export const updateProduct = async (id: string, form: FormData) => {
  try {
    // ensure FormData is sent as-is (prevent global JSON transform)
    const response = await axiosInstance.put(`/api/products/${id}`, form, {
      transformRequest: [(data) => data],
    });
    if (!isSuccess(response.status)) {
      throw new Error("Failed to update product");
    }
    const updated = response.data?.data ?? response.data;
    return { ...updated, id: updated.id ?? updated._id };
  } catch (error) {
    console.error("Error updating product:", error);
    throw error;
  }
};
