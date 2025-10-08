"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectOption } from "@/components/ui/select"
import { Product } from "@/types/products"

interface ProductDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  product?: Product | null
  onSave?: (form: FormData) => Promise<void> // changed: parent handles FormData
}

export function ProductDialog({ open, onOpenChange, product, onSave }: ProductDialogProps) {
  const [formData, setFormData] = useState({
    name: "",
    category: "",
    price: "",
    stock: "",
    description: "",
  })
  const [saving, setSaving] = useState(false)

  // Track existing image URLs (strings from product) and newly selected File objects
  const [existingImages, setExistingImages] = useState<string[]>(product?.images ?? [])
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const [filePreviews, setFilePreviews] = useState<string[]>([]) // object URLs for selectedFiles

  useEffect(() => {
    // initialize form and existing images when product changes
    if (product) {
      setFormData({
        name: product.name ?? "",
        category: product.category ?? "",
        price: product.price != null ? product.price.toString() : "",
        stock: product.stock != null ? product.stock.toString() : "",
        description: product.description ?? "",
      })
      setExistingImages(product.images ?? [])
      setSelectedFiles([])
    } else {
      setFormData({
        name: "",
        category: "",
        price: "",
        stock: "",
        description: "",
      })
      setExistingImages([])
      setSelectedFiles([])
    }
  }, [product])

  useEffect(() => {
    // create object URLs for selected files
    const urls = selectedFiles.map((f) => URL.createObjectURL(f))
    setFilePreviews(urls)

    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u))
    }
  }, [selectedFiles])

  const onFilesAdded = (files: FileList | null) => {
    if (!files) return
    const imageFiles = Array.from(files).filter((f) => f.type.startsWith("image/"))
    if (imageFiles.length === 0) return
    setSelectedFiles((prev) => [...prev, ...imageFiles])
  }

  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault()
    e.stopPropagation()
    onFilesAdded(e.dataTransfer.files)
  }

  const handleDragOver = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault()
    e.stopPropagation()
  }

  const removePreviewAt = (index: number) => {
    if (index < existingImages.length) {
      // remove from existing images
      setExistingImages((prev) => prev.filter((_, i) => i !== index))
    } else {
      // remove from selected files
      const selIndex = index - existingImages.length
      setSelectedFiles((prev) => prev.filter((_, i) => i !== selIndex))
    }
  }

  const fileInputId = "product-images-input"

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!onSave) {
      onOpenChange(false)
      return
    }
    setSaving(true)
    try {
      // Build FormData and append fields + images
      const form = new FormData()
      form.append("name", formData.name)
      form.append("category", formData.category)
      form.append("price", String(parseFloat(formData.price || "0") || 0))
      form.append("stock", String(parseInt(formData.stock || "0") || 0))
      form.append("description", formData.description || "")

      // Include existing image references so backend can keep them
      existingImages.forEach((url) => form.append("existingImages[]", url))

      // Append new files; backend should handle these (Cloudinary upload server-side)
      selectedFiles.forEach((file) => form.append("images", file))

      await onSave(form)
      onOpenChange(false)
    } catch (err) {
      console.error("Error saving product", err)
    } finally {
      setSaving(false)
    }
  }
  

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card border-border max-w-2xl">
        <DialogHeader className="mb-8">
          <DialogTitle className="text-card-foreground">{product ? "Edit Product" : "Add New Product"}</DialogTitle>
          <DialogDescription className="text-muted-foreground">
            {product ? "Update the product details below" : "Fill in the details to create a new product"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-card-foreground">
                Product Name
              </Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Enter product name"
                className="bg-background text-foreground border-border"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="category" className="text-card-foreground">
                Category
              </Label>
              <Select
                id="category"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                required
              >
                <SelectOption value="">Select category</SelectOption>
                <SelectOption value="cases">cases</SelectOption>
                <SelectOption value="screen protectors">screen protectors</SelectOption>
                <SelectOption value="magsafe">magsafe</SelectOption>
                <SelectOption value="cables">cables</SelectOption>
                <SelectOption value="chargers">chargers</SelectOption>
                <SelectOption value="powerbanks">powerbanks</SelectOption>
                <SelectOption value="headphones">headphones</SelectOption>
                <SelectOption value="speakers">speakers</SelectOption>
                <SelectOption value="smartwatches">smartwatches</SelectOption>
                <SelectOption value="tablets">tablets</SelectOption>
                <SelectOption value="laptops">laptops</SelectOption>
                <SelectOption value="accessories">accessories</SelectOption>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="price" className="text-card-foreground">
                Price
              </Label>
              <Input
                id="price"
                type="number"
                step="0.01"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                placeholder="0.00"
                className="bg-background text-foreground border-border"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="stock" className="text-card-foreground">
                Stock
              </Label>
              <Input
                id="stock"
                type="number"
                value={formData.stock}
                onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                placeholder="0"
                className="bg-background text-foreground border-border"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="images" className="text-card-foreground">
              Images
            </Label>

            <label
              htmlFor={fileInputId}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              className="relative flex min-h-[120px] w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-md border-2 border-dashed border-border bg-muted p-4 text-center text-sm hover:border-border"
            >
              <input
                id={fileInputId}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => onFilesAdded(e.target.files)}
              />
              <span className="text-muted-foreground">Drag & drop images here, or click to select (multiple)</span>

              {(existingImages.length > 0 || filePreviews.length > 0) && (
                <div className="mt-3 flex w-full flex-wrap items-center gap-3">
                  {[...existingImages, ...filePreviews].map((src, i) => (
                    <div key={i} className="relative h-20 w-20 overflow-hidden rounded-md border border-border bg-black/5">
                      <img src={src} alt={`preview-${i}`} className="h-full w-full object-cover" />
                      <button
                        type="button"
                        onClick={(ev) => {
                          ev.stopPropagation()
                          removePreviewAt(i)
                        }}
                        className="absolute right-0 top-0 m-1 rounded bg-black/50 px-1 text-xs text-white"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </label>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description" className="text-card-foreground">
              Description
            </Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Enter product description"
              className="bg-background text-foreground border-border min-h-[100px]"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="border-border text-foreground hover:text-white cursor-pointer"
            >
              Cancel
            </Button>
            <Button type="submit" className="bg-primary text-primary-foreground cursor-pointer" disabled={saving}>
              {saving ? "Saving..." : product ? "Update Product" : "Create Product"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

