import apiClient from '../../../lib/api/client';
import { unwrap, unwrapPaged } from '../../../lib/api/helpers';
import type {
  ProductDto,
  ProductDetailDto,
  CreateProductRequest,
  UpdateProductRequest,
  ProductFilter,
  ProductBarcodeDto,
  BarcodeType,
  ProductVariantDto,
  BundleItemDto,
} from '../types/product';

export const productKeys = {
  all: ['products'] as const,
  lists: () => [...productKeys.all, 'list'] as const,
  list: (params: ProductFilter) => [...productKeys.lists(), params] as const,
  details: () => [...productKeys.all, 'detail'] as const,
  detail: (id: string) => [...productKeys.details(), id] as const,
};

export const productApi = {
  getAll: (params: ProductFilter) =>
    apiClient
      .get('/products', { params })
      .then((res) => unwrapPaged<ProductDto>(res)),

  getById: (id: string) =>
    apiClient.get(`/products/${id}`).then((res) => unwrap<ProductDetailDto>(res)),

  create: (data: CreateProductRequest) =>
    apiClient.post('/products', data).then((res) => unwrap<ProductDto>(res)),

  update: (id: string, data: UpdateProductRequest) =>
    apiClient.put(`/products/${id}`, data).then((res) => unwrap<ProductDto>(res)),

  delete: (id: string) => apiClient.delete(`/products/${id}`),

  search: (query: string) =>
    apiClient
      .get('/products', { params: { search: query, pageSize: 20 } })
      .then((res) => unwrapPaged<ProductDto>(res))
      .then((paged) => paged.items),

  getByBarcode: (barcode: string) =>
    apiClient
      .get(`/products/barcode/${barcode}`)
      .then((res) => unwrap<ProductDto>(res)),

  // Barcodes
  addBarcode: (productId: string, data: { barcode: string; type: BarcodeType; isDefault: boolean }) =>
    apiClient
      .post(`/products/${productId}/barcodes`, data)
      .then((res) => unwrap<ProductBarcodeDto>(res)),

  removeBarcode: (productId: string, barcodeId: string) =>
    apiClient.delete(`/products/${productId}/barcodes/${barcodeId}`),

  // Variants
  addVariant: (productId: string, data: { variantGroup: string; options: { name: string; sku: string; barcode: string; priceAdjustment: number }[] }) =>
    apiClient
      .post(`/products/${productId}/variants`, data)
      .then((res) => unwrap<ProductVariantDto[]>(res)),

  // Bundle items
  addBundleItems: (productId: string, data: { items: { productId: string; quantity: number }[] }) =>
    apiClient
      .post(`/products/${productId}/bundle-items`, data)
      .then((res) => unwrap<BundleItemDto[]>(res)),
};
