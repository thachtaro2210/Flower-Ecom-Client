import axiosClient from './axiosClient.js';

export const getProducts = (params) => axiosClient.get('/products', { params });
export const getProductBySlug = (slug) => axiosClient.get(`/products/${slug}`);
export const createReview = (data) => axiosClient.post('/reviews', data);
export const getReviews = (productId) => axiosClient.get(`/reviews/product/${productId}`);
