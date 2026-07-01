import { useQuery, useMutation, UseQueryResult, UseMutationResult } from '@tanstack/react-query';
import apiClient from './apiClient';
import { ProductItem } from '../store/favoritesSlice';

export interface FetchProductsResponse {
  products: ProductItem[];
  total: number;
  skip: number;
  limit: number;
}

interface FetchProductsParams {
  q?: string;
  limit?: number;
  skip?: number;
  category?: string;
}

// Fetch products list query (with search & filter)
export const useFetchProducts = ({
  q = '',
  limit = 10,
  skip = 0,
  category = '',
}: FetchProductsParams): UseQueryResult<FetchProductsResponse, Error> => {
  return useQuery({
    queryKey: ['products', { q, limit, skip, category }],
    queryFn: async () => {
      let url = '/products';
      const params: Record<string, any> = { limit, skip };
      
      if (q) {
        url = '/products/search';
        params.q = q;
      } else if (category && category !== 'All') {
        url = `/products/category/${category.toLowerCase()}`;
      }

      const response = await apiClient.get<any>(url, { params });
      
      // Map API response keys to match local ProductItem type mapping
      const products = response.data.products.map((p: any) => ({
        id: String(p.id),
        title: p.title,
        description: p.description,
        price: p.price,
        imageUrl: p.thumbnail || (p.images && p.images[0]) || '',
        category: p.category,
        rating: p.rating,
      }));

      return {
        ...response.data,
        products,
      };
    },
    placeholderData: (previousData) => previousData, // keep previous data during search updates
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });
};

// Fetch item details query
export const useFetchProductDetails = (id: string): UseQueryResult<ProductItem, Error> => {
  return useQuery({
    queryKey: ['product', id],
    queryFn: async () => {
      const response = await apiClient.get<any>(`/products/${id}`);
      const p = response.data;
      
      return {
        id: String(p.id),
        title: p.title,
        description: p.description,
        price: p.price,
        imageUrl: p.thumbnail || (p.images && p.images[0]) || '',
        category: p.category,
        rating: p.rating,
      };
    },
    enabled: !!id,
    staleTime: 10 * 60 * 1000, // Cache detail page for 10 minutes
  });
};

// Fetch all available categories for filtering
export const useFetchCategories = (): UseQueryResult<string[], Error> => {
  return useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const response = await apiClient.get<string[]>('/products/category-list');
      // Capitalize for display and add 'All'
      const formatted = response.data.map(
        (cat) => cat.charAt(0).toUpperCase() + cat.slice(1)
      );
      return ['All', ...formatted];
    },
    staleTime: 24 * 60 * 60 * 1000, // Categories change rarely, cache for 1 day
  });
};
