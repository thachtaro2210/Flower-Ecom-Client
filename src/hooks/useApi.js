import { useState, useCallback } from 'react';

export const useApi = (apiFunc) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const execute = useCallback(
    async (...args) => {
      setLoading(true);
      setError(null);
      try {
        const response = await apiFunc(...args);
        const resData = response.data;
        if (resData && resData.success) {
          setData(resData.data);
          return resData.data;
        } else {
          throw new Error(resData?.message || 'Có lỗi xảy ra');
        }
      } catch (err) {
        const errMsg = err.response?.data?.message || err.message || 'Lỗi không xác định';
        setError(errMsg);
        throw new Error(errMsg);
      } finally {
        setLoading(false);
      }
    },
    [apiFunc]
  );

  return { data, loading, error, execute, setData };
};
