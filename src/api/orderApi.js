import axiosClient from './axiosClient.js';

export const createOrder = (data) => axiosClient.post('/orders', data);
export const getUserOrders = (params) => axiosClient.get('/orders', { params });
export const getOrderById = (id) => axiosClient.get(`/orders/${id}`);
export const verifyVNPayReturn = (searchParams) => axiosClient.get(`/orders/vnpay-ipn?${searchParams}`);
