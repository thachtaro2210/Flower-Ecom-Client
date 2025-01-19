import axiosClient from './axiosClient.js';

export const getCategories = (params) => axiosClient.get('/categories', { params });
