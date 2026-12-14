"use client";

import { FormEvent, useEffect, useRef, useState } from "react";

type Product = {
  id: string;
  name: string;
  brand: string;
  category: string;
  price: number;
  old_price: number | null;
  stock: number;
  sku: string | null;
  published: boolean;
  image: string | null;
  description: string | null;
  ingredients: string | null;
  how_to_use: string | null;
  featured: boolean;
};

const categories = ["skincare", "bodycare", "haircare", "wellness", "makeup", "fragrance", "beauty-tools"];

function readImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("Could not read image"));
    reader.onerror = () => reject(new Error("Could not read image"));
    reader.readAsDataURL(file);
  });
}

async function responseMessage(response: Response): Promise<{
  error?: string;
  imported?: number;
  created?: number;
  updated?: number;
}> {
  const text = await response.text();
  if (!text) return {};
  try {
    return JSON.parse(text) as { error?: string; imported?: number; created?: number; updated?: number };
  } catch {
    throw new Error("The server returned an invalid response");
  }
}

async function responseError(response: Response, fallback: string): Promise<string> {
  try {
    const data: unknown = await response.json();
    if (data && typeof data === "object" && "error" in data && typeof data.error === "string") {
      return data.error;
    }
  } catch {
    return fallback;
  }
  return fallback;
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const editorDialogRef = useRef<HTMLDialogElement>(null);
  const loadRequestId = useRef(0);
  const [search, setSearch] = useState("");
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [productsError, setProductsError] = useState("");
  const [productActionMessage, setProductActionMessage] = useState("");
  const [deletingProductId, setDeletingProductId] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const [importMessage, setImportMessage] = useState("");
  const [importError, setImportError] = useState("");

  useEffect(() => {
    const dialog = editorDialogRef.current;
    if (!dialog) return;
    if (showForm && !dialog.open) dialog.showModal();
    if (!showForm && dialog.open) dialog.close();
  }, [showForm]);

  async function load(query = "") {
    const requestId = ++loadRequestId.current;
    setLoadingProducts(true);
    setProductsError("");
    try {
      const response = await fetch(`/api/admin/products${query ? `?search=${encodeURIComponent(query)}` : ""}`);
      if (!response.ok) {
        throw new Error(await responseError(response, "Unable to load products"));
      }
      const result: unknown = await response.json();
      if (!Array.isArray(result)) throw new Error("The server returned an invalid product list");
      if (requestId === loadRequestId.current) setProducts(result as Product[]);
    } catch (loadFailure) {
      if (requestId === loadRequestId.current) {
        setProductsError(loadFailure instanceof Error ? loadFailure.message : "Unable to load products");
      }
    } finally {
      if (requestId === loadRequestId.current) setLoadingProducts(false);
    }
  }

  useEffect(() => { void load(); }, []);

  function openCreateForm() {
    setEditingProduct(null);
    setError("");
    setShowForm(true);
  }

  function openEditForm(product: Product) {
    setEditingProduct(product);
    setError("");
    setShowForm(true);
  }

  async function submitProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setSaving(true);
    setError("");
    try {
      const form = new FormData(formElement);
      const selectedImage = form.get("imageFile");
      const image = selectedImage instanceof File && selectedImage.size > 0
        ? await readImage(selectedImage)
        : undefined;
      const body = {
        name: String(form.get("name") ?? "").trim(),
        brand: String(form.get("brand") ?? "").trim(),
        category: String(form.get("category") ?? ""),
        price: Number(form.get("price")),
        oldPrice: form.get("oldPrice") ? Number(form.get("oldPrice")) : null,
        stock: Number(form.get("stock")),
        sku: String(form.get("sku") ?? "").trim(),
        description: String(form.get("description") ?? "").trim(),
        ingredients: String(form.get("ingredients") ?? "").trim(),
        howToUse: String(form.get("howToUse") ?? "").trim(),
        featured: form.get("featured") === "on",
        published: form.get("published") === "on",
        image,
      };
      const endpoint = editingProduct
        ? `/api/admin/products/${editingProduct.id}`
        : "/api/admin/products";
      const response = await fetch(endpoint, {
        method: editingProduct ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await responseMessage(response);
      if (!response.ok) throw new Error(data.error || "Unable to save product");
      setShowForm(false);
      setEditingProduct(null);
      setProductActionMessage(editingProduct ? "Product updated." : "Product added.");
      await load(search);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Unable to save product");
    } finally {
      setSaving(false);
    }
  }

  async function importProducts(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setImporting(true);
    setImportError("");
    setImportMessage("");
    try {
      const form = new FormData(formElement);
      const response = await fetch("/api/admin/products/import", { method: "POST", body: form });
      const data = await responseMessage(response);
      if (!response.ok) throw new Error(data.error || "Unable to import products");
      setImportMessage(
        `Imported ${data.imported ?? 0} products: added ${data.created ?? 0}, updated ${data.updated ?? 0}.`
      );
      formElement.reset();
      await load(search);
    } catch (importFailure) {
      setImportError(importFailure instanceof Error ? importFailure.message : "Unable to import products");
    } finally {
      setImporting(false);
    }
  }

  function downloadTemplate() {
    const content = "name,brand,category,price,oldPrice,stock,sku,description,ingredients,howToUse,image\nExample product,Example brand,skincare,1200,1500,10,SKU-001,Product description,,,example.jpg";
    const url = URL.createObjectURL(new Blob([content], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "product-import-template.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  async function removeProduct(id: string) {
    if (!window.confirm("Delete this product? This cannot be undone.")) return;
    setDeletingProductId(id);
    setProductsError("");
    setProductActionMessage("");
    try {
      const response = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
      if (!response.ok) {
        throw new Error(await responseError(response, "Unable to delete product"));
      }
      setProductActionMessage("Product deleted.");
      await load(search);
    } catch (deleteFailure) {
      setProductsError(deleteFailure instanceof Error ? deleteFailure.message : "Unable to delete product");
    } finally {
      setDeletingProductId(null);
    }
  }

  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-brand-blue">Catalogue</p>
          <h2 className="mt-1 font-display text-2xl text-ink">Products</h2>
        </div>
        <button className="btn-primary" type="button" onClick={openCreateForm}>
          Add product
        </button>
      </div>

      <dialog
        ref={editorDialogRef}
        aria-labelledby="product-editor-title"
        onCancel={(event) => {
          event.preventDefault();
          setShowForm(false);
        }}
        onClose={() => setShowForm(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) setShowForm(false);
        }}
        className="max-h-[90vh] w-[96vw] max-w-5xl overflow-y-auto border-0 bg-transparent p-0 shadow-2xl backdrop:bg-black/60"
      >
        {showForm && (
        <form key={editingProduct?.id ?? "new-product"} onSubmit={submitProduct} className="grid grid-cols-1 gap-4 border border-line/10 bg-white p-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex items-center justify-between sm:col-span-2 lg:col-span-4">
            <h3 id="product-editor-title" className="font-display text-xl">{editingProduct ? "Edit product" : "Add product"}</h3>
            <button type="button" onClick={() => setShowForm(false)} className="text-sm font-semibold text-muted hover:text-ink" aria-label="Close product editor">Close</button>
          </div>
          {error && <p role="alert" className="text-sm text-red-600 sm:col-span-2 lg:col-span-4">{error}</p>}
          <AdminField label="Product name" name="name" required defaultValue={editingProduct?.name} />
          <AdminField label="Brand" name="brand" defaultValue={editingProduct?.brand} />
          <label className="text-sm font-semibold text-ink">Category
            <select name="category" className="admin-input mt-2" defaultValue={editingProduct?.category ?? "skincare"}>
              {editingProduct?.category && !categories.includes(editingProduct.category) && (
                <option value={editingProduct.category}>{editingProduct.category}</option>
              )}
              {categories.map((category) => <option key={category} value={category}>{category}</option>)}
            </select>
          </label>
          <AdminField label="SKU" name="sku" defaultValue={editingProduct?.sku ?? ""} />
          <AdminField label="Price (KES)" name="price" type="number" min={0} step="0.01" required defaultValue={editingProduct?.price} />
          <AdminField label="Old price" name="oldPrice" type="number" min={0} step="0.01" defaultValue={editingProduct?.old_price ?? ""} />
          <AdminField label="Stock" name="stock" type="number" min={0} step={1} required defaultValue={editingProduct?.stock ?? 0} />
          <label className="text-sm font-semibold text-ink">
            Product image (JPG, PNG, WebP; max 2 MB)
            <input name="imageFile" type="file" accept="image/jpeg,image/png,image/webp" className="mt-2 block w-full text-sm" />
          </label>
          {editingProduct?.image && <div className="flex items-center gap-3 text-sm text-muted"><img className="h-14 w-14 rounded border object-cover" src={editingProduct.image} alt="" />Current image (choose a file to replace)</div>}
          <label className="text-sm font-semibold text-ink sm:col-span-2 lg:col-span-4">Description
            <textarea name="description" rows={3} className="admin-input mt-2" defaultValue={editingProduct?.description ?? ""} />
          </label>
          <AdminField label="Ingredients" name="ingredients" defaultValue={editingProduct?.ingredients ?? ""} />
          <AdminField label="How to use" name="howToUse" defaultValue={editingProduct?.how_to_use ?? ""} />
          <label className="flex items-center gap-2 text-sm font-semibold text-ink">
            <input name="featured" type="checkbox" defaultChecked={editingProduct?.featured ?? false} /> Featured
          </label>
          <label className="flex items-center gap-2 text-sm font-semibold text-ink">
            <input name="published" type="checkbox" defaultChecked={editingProduct?.published ?? true} /> Published
          </label>
          <div className="sm:col-span-2 lg:col-span-4">
            <button className="btn-primary" type="submit" disabled={saving}>{saving ? "Saving..." : editingProduct ? "Save changes" : "Save product"}</button>
          </div>
        </form>
        )}
      </dialog>

      <form onSubmit={importProducts} className="mb-6 border border-line/10 bg-white p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <h3 className="font-display text-xl text-ink">Import multiple products</h3>
            <p className="mt-1 text-sm text-muted">
              Upload a CSV or Excel .xlsx sheet (up to 700 rows). Existing products are updated by
              SKU, or by product name and brand when no SKU is provided. Optional image files must
              be JPG, PNG, or WebP; match each spreadsheet&apos;s image column to an uploaded filename.
            </p>
          </div>
          <button type="button" className="text-sm font-semibold text-brand-blue underline" onClick={downloadTemplate}>Download CSV template</button>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-semibold text-ink">CSV or Excel file (max 5 MB)
            <input name="file" type="file" accept=".csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" required className="mt-2 block w-full text-sm" />
          </label>
          <label className="text-sm font-semibold text-ink">Product images (optional, max 2 MB each; all files combined max 8 MB)
            <input name="images" type="file" accept="image/jpeg,image/png,image/webp" multiple className="mt-2 block w-full text-sm" />
          </label>
        </div>
        <p className="mt-3 text-xs text-muted">Columns: name, brand, category, price, oldPrice, stock, sku, description, ingredients, howToUse, image. Set image to the exact uploaded filename, e.g. SKU-001.jpg.</p>
        {importError && <p role="alert" className="mt-3 text-sm text-red-600">{importError}</p>}
        {importMessage && <p role="status" className="mt-3 text-sm text-green-700">{importMessage}</p>}
        <button type="submit" className="btn-dark mt-4" disabled={importing}>{importing ? "Importing..." : "Import products"}</button>
      </form>

      <div className="mb-4">
        <input
          className="admin-input max-w-md"
          placeholder="Search products..."
          value={search}
          onChange={(event) => { setSearch(event.target.value); void load(event.target.value); }}
        />
      </div>
      {productsError && <p role="alert" className="mb-4 text-sm text-red-600">{productsError}</p>}
      {productActionMessage && <p role="status" className="mb-4 text-sm text-green-700">{productActionMessage}</p>}

      <div className="overflow-x-auto border border-line/10 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F8FAFC] text-xs uppercase tracking-wider text-muted">
            <tr><th className="px-5 py-3">Product</th><th className="px-5 py-3">Category</th><th className="px-5 py-3">Price</th><th className="px-5 py-3">Stock</th><th className="px-5 py-3">Visibility</th><th className="px-5 py-3">Actions</th></tr>
          </thead>
          <tbody>
            {loadingProducts ? (
              <tr><td colSpan={6} className="px-5 py-8 text-center text-muted">Loading products...</td></tr>
            ) : products.length === 0 ? (
              <tr><td colSpan={6} className="px-5 py-8 text-center text-muted">No products found.</td></tr>
            ) : products.map((product) => (
              <tr key={product.id} className="border-t border-line/10">
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    {product.image && <img className="h-11 w-11 rounded border object-cover" src={product.image} alt="" />}
                    <div><p className="font-semibold text-ink">{product.name}</p><p className="text-xs text-muted">{product.brand}</p></div>
                  </div>
                </td>
                <td className="px-5 py-4">{product.category}</td>
                <td className="px-5 py-4">KES {Number(product.price).toLocaleString()}</td>
                <td className="px-5 py-4">{product.stock}</td>
                <td className="px-5 py-4">{product.published ? "Published" : "Hidden"}</td>
                <td className="px-5 py-4">
                  <div className="flex gap-3">
                    <button type="button" className="text-xs font-bold uppercase text-brand-blue" onClick={() => openEditForm(product)}>Edit</button>
                    <button
                      type="button"
                      className="text-xs font-bold uppercase text-red-600 disabled:opacity-50"
                      onClick={() => void removeProduct(product.id)}
                      disabled={deletingProductId === product.id}
                    >
                      {deletingProductId === product.id ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <style jsx global>{`
        .admin-input { width: 100%; border: 1px solid rgba(37,49,64,.20); padding: .75rem .9rem; outline: none; background: white; }
        .admin-input:focus { border-color: #1683FF; }
      `}</style>
    </div>
  );
}

function AdminField({
  label,
  name,
  type = "text",
  required = false,
  defaultValue,
  min,
  step,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  defaultValue?: string | number;
  min?: number;
  step?: number | string;
}) {
  return (
    <label className="text-sm font-semibold text-ink">{label}
      <input name={name} type={type} min={min} step={step} required={required} defaultValue={defaultValue} className="admin-input mt-2" />
    </label>
  );
}
