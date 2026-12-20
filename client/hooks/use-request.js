import axios from 'axios';
import { useState } from 'react';

const toMessages = (err) => {
  const errors = err?.response?.data?.errors;
  if (Array.isArray(errors) && errors.length) return errors.map((e) => e.message);
  return ['Something went wrong. Please try again.'];
};

export default ({ url, method, body, onSuccess }) => {
  const [errors, setErrors] = useState(null);
  const [loading, setLoading] = useState(false);

  const doRequest = async (props = {}) => {
    setErrors(null);
    setLoading(true);
    try {
      const response = await axios[method](url, { ...body, ...props });
      if (onSuccess) {
        await onSuccess(response.data);
      }
      return response.data;
    } catch (err) {
      setErrors(toMessages(err));
    } finally {
      setLoading(false);
    }
  };

  return { doRequest, errors, setErrors, loading };
};
