"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Plus, Search } from "lucide-react"
import { ProductsTable } from "@/components/products-table"
import { ProductDialog } from "@/components/product-dialog"
import { getProducts, createProduct } from "@/api/products/requests"
import { Product } from "@/types/products"

export default function ProductsPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      const data = await getProducts()
      setProducts(data)
      setLoading(false)
    }
    load()
  }, [])

  const handleCreate = async (form: FormData) => {
    const created = await createProduct(form)
    setProducts((prev) => [created, ...prev])
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Products</h1>
          <p className="text-muted-foreground mt-1">Manage your product inventory and pricing</p>
        </div>
        <Button
          className="bg-primary text-primary-foreground cursor-pointer hover:bg-primary/90"
          onClick={() => setIsDialogOpen(true)}
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Product
        </Button>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-card text-card-foreground border-border"
          />
        </div>
      </div>

      <ProductsTable searchQuery={searchQuery} products={products} setProducts={setProducts} loading={loading} />
      <ProductDialog open={isDialogOpen} onOpenChange={setIsDialogOpen} onSave={handleCreate} />
    </div>
  )
}
