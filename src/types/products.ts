export type Category =
  | "cases"
  | "screen protectors"
  | "magsafe"
  | "cables"
  | "chargers"
  | "powerbanks"
  | "headphones"
  | "speakers"
  | "smartwatches"
  | "tablets"
  | "laptops"
  | "accessories"

export interface Product {
  _id?: string
  id?: string
  name: string
  images?: string[]
  description?: string
  price: number
  rating?: number
  stock: number
  category?: Category | string
  createdAt?: string
  updatedAt?: string
}