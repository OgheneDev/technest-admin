"use client"

import { useState } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Card } from "@/components/ui/card"
import { ProductDialog } from "./product-dialog"
import { Product } from "@/types/products"
import { deleteProduct as apiDeleteProduct, updateProduct as apiUpdateProduct } from "@/api/products/requests"

interface ProductsTableProps {
  searchQuery: string
  products: Product[]
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>
  loading?: boolean
}

export function ProductsTable({ searchQuery, products, setProducts, loading = false }: ProductsTableProps) {
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  const filteredProducts = products.filter((product) =>
    (product.name ?? "").toLowerCase().includes(searchQuery.toLowerCase()),
  )

  const handleDelete = async (id: string) => {
    try {
      await apiDeleteProduct(id)
      setProducts((prev) => prev.filter((p) => (p.id ?? p._id) !== id))
    } catch (err) {
      console.error("Failed to delete product", err)
    }
  }

  const handleEdit = (product: Product) => {
    setEditingProduct(product)
    setIsDialogOpen(true)
  }

  const handleUpdate = async (form: FormData) => {
    if (!editingProduct) return
    try {
      const updated = await apiUpdateProduct(editingProduct.id ?? editingProduct._id ?? "", form)
      setProducts((prev) => prev.map((p) => ((p.id ?? p._id) === (updated.id ?? updated._id) ? { ...p, ...updated } : p)))
    } catch (err) {
      console.error("Failed to update product", err)
      throw err
    }
  }

  function humanizeCategory(cat?: string | null) {
    if (!cat) return ""
    return String(cat)
      .split(/[\s-_]+/)
      .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
      .join(" ")
  }

  const priceFormatter = new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 2,
  })

  return (
    <>
      <Card className="bg-card border-border">
        <Table>
          <TableHeader>
            <TableRow className="border-border hover:bg-transparent">
              <TableHead className="text-muted-foreground">Product</TableHead>
              <TableHead className="text-muted-foreground">Category</TableHead>
              <TableHead className="text-muted-foreground">Price</TableHead>
              <TableHead className="text-muted-foreground">Stock</TableHead>
              <TableHead className="text-muted-foreground text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              // skeleton rows
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={`skeleton-${i}`} className="border-border">
                  <TableCell>
                    <div className="h-6 w-40 rounded bg-gray-700/40 animate-pulse" />
                  </TableCell>
                  <TableCell>
                    <div className="h-4 w-24 rounded bg-gray-700/40 animate-pulse" />
                  </TableCell>
                  <TableCell>
                    <div className="h-4 w-16 rounded bg-gray-700/40 animate-pulse" />
                  </TableCell>
                  <TableCell>
                    <div className="h-4 w-12 rounded bg-gray-700/40 animate-pulse" />
                  </TableCell>
                  <TableCell>
                    <div className="h-5 w-20 rounded bg-gray-700/40 animate-pulse" />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="ml-auto flex items-center justify-end gap-2">
                      <div className="h-8 w-8 rounded-full bg-gray-700/40 animate-pulse" />
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : filteredProducts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6}>
                  <div className="py-8 text-center text-muted-foreground">No products found.</div>
                </TableCell>
              </TableRow>
            ) : (
              filteredProducts.map((product) => (
                <TableRow key={product.id ?? product._id} className="border-border">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <img
                        src={(product.images && product.images[0]) || "/placeholder.svg"}
                        alt={product.name}
                        className="h-10 w-10 rounded-lg object-cover bg-muted"
                      />
                      <span className="font-medium text-card-foreground">{product.name}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-card-foreground">{humanizeCategory(product.category)}</TableCell>
                  <TableCell className="text-card-foreground">{priceFormatter.format(product.price ?? 0)}</TableCell>
                  <TableCell>
                    <span
                      className={
                        (product.stock ?? 0) === 0
                          ? "text-destructive"
                          : (product.stock ?? 0) < 30
                          ? "text-yellow-500"
                          : "text-card-foreground"
                      }
                    >
                      {product.stock ?? 0}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger>
                        <Button variant="ghost" size="icon" className="text-muted-foreground cursor-pointer hover:bg-white">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent className="bg-popover border-border">
                        <DropdownMenuItem onClick={() => handleEdit(product)} className="text-blue-700">
                          <Pencil className="h-4 w-4 mr-2" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleDelete(product.id ?? product._id ?? "")} className="text-destructive">
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      <ProductDialog open={isDialogOpen} onOpenChange={setIsDialogOpen} product={editingProduct} onSave={handleUpdate} />
    </>
  )
}
