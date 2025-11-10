import React, { useState } from 'react';
import { SearchQuery, BusinessCategory } from '../types';
import { BUSINESS_CATEGORIES } from '../constants';

interface SearchFormProps {
  onSearch: (query: SearchQuery) => void;
}

export const SearchForm: React.FC<SearchFormProps> = ({ onSearch }) => {
  const [product, setProduct] = useState('Flooring');
  const [category, setCategory] = useState<BusinessCategory>(BusinessCategory.CONTRACTOR);
  const [location, setLocation] = useState('Essex, UK');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!product.trim() || !category || !location.trim()) {
      setError('All fields are required.');
      return;
    }
    setError('');
    onSearch({ product, category, location });
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-2xl font-semibold text-center text-white mb-6">Start Your Research</h2>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="product" className="block text-sm font-medium text-slate-300">
            Product / Sector
          </label>
          <input
            type="text"
            id="product"
            value={product}
            onChange={(e) => setProduct(e.target.value)}
            className="mt-1 block w-full bg-slate-700/50 border-slate-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            placeholder="e.g., Flooring, Roofing"
          />
        </div>
        <div>
          <label htmlFor="category" className="block text-sm font-medium text-slate-300">
            Business Category
          </label>
          <select
            id="category"
            value={category}
            onChange={(e) => setCategory(e.target.value as BusinessCategory)}
            className="mt-1 block w-full bg-slate-700/50 border-slate-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
          >
            {BUSINESS_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="location" className="block text-sm font-medium text-slate-300">
            Location
          </label>
          <input
            type="text"
            id="location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="mt-1 block w-full bg-slate-700/50 border-slate-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            placeholder="e.g., Essex, UK"
          />
        </div>
        {error && <p className="text-sm text-red-400">{error}</p>}
        <div>
          <button
            type="submit"
            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-indigo-500 transition-colors duration-200"
          >
            Search Google
          </button>
        </div>
      </form>
    </div>
  );
};