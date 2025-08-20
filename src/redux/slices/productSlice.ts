import { createSlice, createAsyncThunk } from "@reduxjs/toolkit"
import api from "../../api/axiosInstance"
import { toast } from "react-toastify"


export interface subCategory {
    id: number
    name: string
    abbreviation?: string
    description?: string
    slug?: string // NEW
    categoryId: number
  }

export interface ProductVariant {
  id?: number
  productId?: number
  name?: string
  price?: number
  originalPrice?: number
  sku?: string
  size?: string
  color?: string
  countInStock?: number
  primaryImage: string;
  primaryImageId: number;
  lowStockThreshold?: number
  images?: any // JSON array of image URLs
  attributes?: any // JSON object for size, color, etc.
  weight?: number
  length?: number
  width?: number
  height?: number
  dimensions?: any // JSON object for dimensions
  status?: string
  product?: {
    id: number;
    name: string;
    brand?: any;
    category?: {
      name: string;
    };
  };
  variantImages?: Array<{
    id: number
    url: string
  }>

  // NEW FIELDS - Added for enhanced functionality
  slug?: string // SEO: For individual variant pages
  compareAtPrice?: number // Compare at price for discounts
  costPrice?: number // Cost price for profit calculation
  isDefault?: boolean // Performance: Default variant
  isDigital?: boolean // Digital variant
  isFeatured?: boolean
  downloadUrl?: string // For digital products
  downloadLimit?: number // Download limit for digital products
  isVisible?: boolean // Performance: Hide/show variant
  trackQuantity?: boolean // Whether to track inventory
  allowBackorder?: boolean // Allow orders when out of stock
  position?: number // Display position
  taxCode?: string // Tax classification code
  requiresShipping?: boolean // Override product shipping requirement
  shippingClass?: string // Shipping class for rates
  detailDescription?: string // Detailed variant description
  barcode?: string // For UPC, EAN, etc.
  createdAt?: string
  updatedAt?: string
}


export interface Review {
  id: number;
  productId: number;
  userId: number;
  variantId?: number | null;
  rating: number;
  title?: string | null;
  comment?: string | null;
  isApproved?: boolean;
  user?: {
    id: number;
    name: string;
    profileImage?: {
      id: number;
      url: string;
    } | null;
  };
}
export interface Product {
  id?: number
  name?: string
  brandId?: number
  categoryId?: number
  subCategoryId?: number // NEW: SubCategory relation
  description?: string
  sku?: string
  status?: string
  videoUrlId?: number
  tags?: any // JSON array of strings
  createdAt?: string
  updatedAt?: string
  createdBy?: number
  updatedBy?: number

  // NEW FIELDS - Added for SEO, Performance & Business
  slug?: string // SEO: URL-friendly identifier
  shortDescription?: string // Short product description
  metaTitle?: string // SEO: Page title
  metaDescription?: string // SEO: Meta description
  metaKeywords?: string // SEO: Keywords
  isVisible?: boolean // Performance: Hide/show product
  isFeatured?: boolean // Performance: Featured products
  isDigital?: boolean // Digital vs physical product
  requiresShipping?: boolean // Shipping requirement
  taxable?: boolean // Tax calculation
  warranty?: string // Warranty information
  sortOrder?: number // Performance: Display order
  viewCount?: number // Performance: Track popularity
  salesCount?: number // Track total sales
  averageRating?: number // Cached average rating
  reviewCount?: number // Cached review count
  minPrice?: number // Minimum variant price
  maxPrice?: number // Maximum variant price
  manufacturerCode?: string // Manufacturer product code
  hsCode?: string // Harmonized System code for customs
  originCountry?: string // Country of manufacture

  // Relations
  brand?: {
    id: number
    name: string
    description?: string
    slug?: string // NEW
    website?: string // NEW
    countryOfOrigin?: string // NEW
    brandImage?: Array<{
      id: number
      url: string
    }>
  }
  category?: {
    id: number
    name: string
    description?: string
    slug?: string // NEW
    metaTitle?: string // NEW
    metaDescription?: string // NEW
    categoryImage?: Array<{
      id: number
      url: string
    }>
    subCategories?: subCategory[] // NEW: Include subcategories
  }
  subCategory?: subCategory[]


  variants?: ProductVariant[]
  productVideoUrl?: {
    id: number
    url: string
  }
  reviews?: Review[]
  _count?: {
    reviews: number
    variants: number
  }
  totalReviews?: number
}

interface ProductState {
  products: Product[]
  loading: boolean
  error: string | null
  pagination?: {
    total: number
    pages: number
    page: number
    limit: number
  }
  selectedProduct?: Product | null
  selectedProductLoading: boolean
  selectedProductError: string | null
  featuredProducts: Product[]
  featuredProductsLoading: boolean
  featuredProductsError: string | null
  popularProducts: Product[]
  popularProductsLoading: boolean
  popularProductsError: string | null
}

// Initial State
const initialState: ProductState = {
  products: [],
  loading: false,
  error: null,
  pagination: undefined,
  selectedProduct: null,
  selectedProductLoading: false,
  selectedProductError: null,
  featuredProducts: [],
  featuredProductsLoading: false,
  popularProducts: [],
  popularProductsLoading: false,
  featuredProductsError: null,
  popularProductsError: null,
}

// Async Thunk for fetching products
export const fetchProducts = createAsyncThunk(
  "product/fetchProducts",
  async (
    args: {
      page?: number
      limit?: number
      search?: string
      categoryId?: number
      subcategoryId?: number
      brandId?: number
      isVisible?: boolean
      isFeatured?: boolean
      status?: string
      sortBy?: string
      sortOrder?: 'asc' | 'desc'
      minPrice?: number
      maxPrice?: number
      featured?: boolean
    } = {},
    { rejectWithValue }
  ) => {
    try {
      const queryParams = new URLSearchParams()
      if (args.page) queryParams.append("page", args.page.toString())
      if (args.limit) queryParams.append("limit", args.limit.toString())
      if (args.search) queryParams.append("search", args.search)
      if (args.categoryId) queryParams.append("categoryId", args.categoryId.toString())
      if (args.subcategoryId) queryParams.append("subcategoryId", args.subcategoryId.toString())
      if (args.brandId) queryParams.append("brandId", args.brandId.toString())
      if (args.isVisible !== undefined) queryParams.append("isVisible", args.isVisible.toString())
      if (args.isFeatured !== undefined) queryParams.append("isFeatured", args.isFeatured.toString())
      if (args.featured !== undefined) queryParams.append("featured", args.featured.toString())
      if (args.status) queryParams.append("status", args.status)
      if (args.sortBy) queryParams.append("sortBy", args.sortBy)
      if (args.sortOrder) queryParams.append("sortOrder", args.sortOrder)
      if (args.minPrice) queryParams.append("minPrice", args.minPrice.toString())
      if (args.maxPrice) queryParams.append("maxPrice", args.maxPrice.toString())

      const response = await api.get(`product?${queryParams.toString()}`)
      return response.data.data
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || "Failed to load products.")
    }
  },
)

// NEW: Async Thunk for fetching featured product variants
export const fetchFeaturedProductVariants = createAsyncThunk(
  "product/fetchFeaturedProductVariants",
  async (
    args: {
      limit?: number
      variantIsFeatured?: boolean
    } = {},
    { rejectWithValue }
  ) => {
    try {
      const queryParams = new URLSearchParams()
      if (args.limit) queryParams.append("limit", args.limit.toString())
      if (args.variantIsFeatured !== undefined) queryParams.append("variantIsFeatured", args.variantIsFeatured.toString())
      
      const response = await api.get(`product?${queryParams.toString()}`)
      
      // Filter products that have featured variants
      const productsWithFeaturedVariants = response.data.data?.products || response.data.data || []
      const filteredProducts = productsWithFeaturedVariants.filter((product: Product) => 
        product.variants && product.variants.some(variant => variant.isFeatured === true)
      )
      
      return {
        products: filteredProducts,
        pagination: response.data.data?.pagination
      }
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || "Failed to load featured products.")
    }
  },
)

// Async Thunk for deleting a product
export const deleteProduct = createAsyncThunk(
  "product/deleteProduct",
  async (id: number, { rejectWithValue, dispatch }) => {
    try {
      await api.delete(`product/${id}`)
      dispatch(removeProduct(id))
      toast.success("Product deleted successfully!")
    } catch (error: any) {
      toast.error("Failed to delete product. Please try again.")
      return rejectWithValue(error.response?.data?.message || "Failed to delete the product.")
    }
  },
)

// Async Thunk for updating a product
export const updateProduct = createAsyncThunk(
  "product/updateProduct",
  async (productData: Product, { rejectWithValue, dispatch }) => {
    try {
      const { id, ...rest } = productData
      const response = await api.put(`product/${id}`, rest)
      if (response.data.success) {
        toast.success("Product updated successfully!")
        dispatch(editProduct(response.data.data))
      } else {
        toast.error("Failed to update product. Please try again.")
      }
      return response.data.data
    } catch (error: any) {
      toast.error("Failed to update product. Please try again.")
      return rejectWithValue(error.response?.data?.message || "Failed to update product.")
    }
  },
)

// Async Thunk for fetching a product by ID
export const fetchProductById = createAsyncThunk(
  "product/fetchProductById",
  async (id: number, { rejectWithValue }) => {
    try {
      const response = await api.get(`product/${id}`)
      return response.data.data
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || "Failed to fetch product.")
    }
  },
)

// Async Thunk for creating a product
export const createProduct = createAsyncThunk(
  "product/createProduct",
  async (newProductData: any, { rejectWithValue, dispatch }) => {
    try {
      const response = await api.post("product", newProductData)
      if (response.data.success) {
        toast.success("Product added successfully!")
        dispatch(addProduct(response.data.data))
      } else {
        toast.error("Failed to add product. Please try again.")
      }
      return response.data.data
    } catch (error: any) {
      toast.error("Failed to add product. Please try again.")
      console.error("Failed to add product:", error.message)
      return rejectWithValue(error.response?.data?.message || "Failed to create product.")
    }
  },
)

// NEW: Async Thunk for bulk updating product visibility
export const bulkUpdateProductVisibility = createAsyncThunk(
  "product/bulkUpdateVisibility",
  async (data: { productIds: number[]; isVisible: boolean }, { rejectWithValue, dispatch }) => {
    try {
      const response = await api.put("product/bulk-visibility", data)
      if (response.data.success) {
        toast.success(`Products ${data.isVisible ? "shown" : "hidden"} successfully!`)
        // Refresh products list
        dispatch(fetchProducts({}))
      }
      return response.data.data
    } catch (error: any) {
      toast.error("Failed to update product visibility.")
      return rejectWithValue(error.response?.data?.message || "Failed to update visibility.")
    }
  },
)

// NEW: Async Thunk for updating product SEO
export const updateProductSEO = createAsyncThunk(
  "product/updateSEO",
  async (
    data: {
      productId: number
      slug?: string
      metaTitle?: string
      metaDescription?: string
      metaKeywords?: string
    },
    { rejectWithValue, dispatch },
  ) => {
    try {
      const response = await api.put(`product/${data.productId}/seo`, data)
      if (response.data.success) {
        toast.success("SEO settings updated successfully!")
        dispatch(editProduct(response.data.data))
      }
      return response.data.data
    } catch (error: any) {
      toast.error("Failed to update SEO settings.")
      return rejectWithValue(error.response?.data?.message || "Failed to update SEO.")
    }
  },
)

// NEW: Async Thunk for fetching most popular products (by views/orders)
export const fetchPopularProducts = createAsyncThunk(
  "product/fetchPopularProducts",
    async (_, { rejectWithValue }) => {
      try {
        const response = await api.get(`product-variant/popular`)
        // Prefer .products if paginated, else fallback to array
        const products = response.data.data?.products || response.data.data || []
        return {
          products
        }
      } catch (error: any) {
        return rejectWithValue(error.response?.data?.message || "Failed to load popular products.")
      }
    },
)

// Create Product Slice
const productSlice = createSlice({
  name: "products",
  initialState,
  reducers: {
    removeProduct(state, action) {
      state.products = state.products.filter((product) => product.id !== action.payload)
    },
    editProduct(state, action) {
      const index = state.products.findIndex((product) => product.id === action.payload.id)
      if (index !== -1) {
        state.products[index] = { ...state.products[index], ...action.payload }
      }
    },
    addProduct(state, action) {
      state.products.unshift(action.payload) // Add to beginning for better UX
    },
    // NEW: Update product field
    updateProductField(state, action) {
      const { productId, field, value } = action.payload
      const index = state.products.findIndex((product) => product.id === productId)
      if (index !== -1) {
        state.products[index] = {
          ...state.products[index],
          [field]: value,
        }
      }
    },
    // NEW: Clear selected product
    clearSelectedProduct(state) {
      state.selectedProduct = null
      state.selectedProductError = null
    },
    // NEW: Set loading state
    setLoading(state, action) {
      state.loading = action.payload
    },
    // NEW: Set featured products
    setFeaturedProducts(state, action) {
      state.featuredProducts = action.payload
      state.featuredProductsLoading = false
      state.featuredProductsError = null
    },
    // NEW: Set popular products
    setPopularProducts(state, action) {
      state.popularProducts = action.payload
      state.popularProductsLoading = false
      state.popularProductsError = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false
        state.error = null
        if (action.payload && action.payload.products) {
          state.products = action.payload.products
          state.pagination = action.payload.pagination
        } else {
          state.products = Array.isArray(action.payload) ? action.payload : []
        }
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
        state.products = []
      })
      .addCase(fetchProductById.pending, (state) => {
        state.selectedProductLoading = true
        state.selectedProductError = null
      })
      .addCase(fetchProductById.fulfilled, (state, action) => {
        state.selectedProductLoading = false
        state.selectedProduct = action.payload
        state.selectedProductError = null
      })
      .addCase(fetchProductById.rejected, (state, action) => {
        state.selectedProductLoading = false
        state.selectedProductError = action.payload as string
        state.selectedProduct = null
      })
      .addCase(createProduct.pending, (state) => {
        state.loading = true
      })
      .addCase(createProduct.fulfilled, (state) => {
        state.loading = false
      })
      .addCase(createProduct.rejected, (state) => {
        state.loading = false
      })
      .addCase(updateProduct.pending, (state) => {
        state.loading = true
      })
      .addCase(updateProduct.fulfilled, (state) => {
        state.loading = false
      })
      .addCase(updateProduct.rejected, (state) => {
        state.loading = false
      })
      .addCase(fetchFeaturedProductVariants.pending, (state) => {
        state.featuredProductsLoading = true
        state.featuredProductsError = null
      })
      .addCase(fetchFeaturedProductVariants.fulfilled, (state, action) => {
        state.featuredProductsLoading = false
        state.featuredProductsError = null
        if (action.payload && action.payload.products) {
          state.featuredProducts = action.payload.products
        } else {
          state.featuredProducts = Array.isArray(action.payload) ? action.payload : []
        }
      })
      .addCase(fetchFeaturedProductVariants.rejected, (state, action) => {
        state.featuredProductsLoading = false
        state.featuredProductsError = action.payload as string
        state.featuredProducts = []
      })
      .addCase(fetchPopularProducts.pending, (state) => {
        state.popularProductsLoading = true
        state.popularProductsError = null
      })
      .addCase(fetchPopularProducts.fulfilled, (state, action) => {
        state.popularProductsLoading = false
        state.popularProductsError = null
        if (action.payload && action.payload.products) {
          state.popularProducts = action.payload.products
        } else {
          state.popularProducts = Array.isArray(action.payload) ? action.payload : []
        }
      })
      .addCase(fetchPopularProducts.rejected, (state, action) => {
        state.popularProductsLoading = false
        state.popularProductsError = action.payload as string
        state.popularProducts = []
      })
  },
})

// Export actions
export const { removeProduct, editProduct, addProduct, updateProductField, clearSelectedProduct, setLoading, setFeaturedProducts, setPopularProducts } =
  productSlice.actions

export default productSlice.reducer