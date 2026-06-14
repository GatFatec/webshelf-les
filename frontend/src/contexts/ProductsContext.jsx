import { createContext, useContext, useState, useEffect } from 'react';
import { PRODUCTS_SEED } from '../data/products';
import { listarLivros } from '../services/bookService';
import { mapBookToProduct } from '../utils/orderUtils';

const ProductsContext = createContext(null);

export function ProductsProvider({ children }) {
  const [products, setProducts] = useState(PRODUCTS_SEED);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listarLivros()
      .then(books => {
        if (books && books.length > 0) {
          const merged = new Map(PRODUCTS_SEED.map(product => [product.title, product]));
          books
            .map(mapBookToProduct)
            .forEach(product => {
              const existing = merged.get(product.title);
              merged.set(product.title, {
                ...existing,
                ...product,
                cover: product.cover || existing?.cover || '',
              });
            });
          setProducts([...merged.values()]);
        }
      })
      .catch(() => { /* keep seed data */ })
      .finally(() => setLoading(false));
  }, []);

  const categories = [...new Set(products.map(p => p.cat))];

  return (
    <ProductsContext.Provider value={{ products, categories, loading }}>
      {children}
    </ProductsContext.Provider>
  );
}

export const useProducts = () => useContext(ProductsContext);
