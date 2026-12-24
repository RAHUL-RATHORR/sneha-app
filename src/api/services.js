import apiClient from './client';
import clientHomeData from '../constants/clientHomeData.json';
import clientServiceData from '../constants/clientServiceData.json';
import clientData from '../constants/clientData.json';
import clientProductsData from '../constants/clientProductsData.json';
import clientProductDetailData from '../constants/clientProductDetailData.json';
import clientEventsData from '../constants/clientEventsData.json';

export const getHomeData = async () => {
  try {
    const response = await apiClient.get('/home-data');
    return response.data?.data || response.data;
  } catch (error) {
    return clientHomeData.data;
  }
};

export const getClientsData = async () => {
  try {
    const response = await apiClient.get('/clients');
    return response.data?.data || response.data;
  } catch (error) {
    // Fallback to local mock data on error (e.g. 404)
    return clientData.data;
  }
};

export const getServicesData = async () => {
  try {
    const response = await apiClient.get('/services');
    return response.data?.data || response.data;
  } catch (error) {
    // Fallback to local mock data on error (e.g. 404)
    return clientServiceData.data;
  }
};

export const getBanners = async () => {
  try {
    const response = await apiClient.get('/banners');
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getCategories = async () => {
  try {
    const response = await apiClient.get('/categories');
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getMachines = async (params = {}) => {
  try {
    const response = await apiClient.get('/machines', { params });
    return response.data;
  } catch (error) {
    return { data: clientProductsData.data.products };
  }
};

export const getProducts = async (type, slug) => {
  try {
    const response = await apiClient.get(`/products/${type}/${slug}`);
    return response.data?.data || response.data;
  } catch (error) {
    return clientProductsData.data;
  }
};

export const getMachineDetails = async (slug) => {
  try {
    const response = await apiClient.get(`/product/${slug}`);
    return response.data?.data || response.data;
  } catch (error) {
    // Fallback to local mock data on error (e.g. 404)
    return clientProductDetailData.data;
  }
};

export const submitInquiry = async (data) => {
  try {
    const response = await apiClient.post('/enquiry-process', data);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getAchievementsData = async () => {
  try {
    const response = await apiClient.get('/achievement-data');
    return response.data?.data || response.data;
  } catch (error) {
    const fallbackData = require('../constants/clientAchievementsData.json');
    return fallbackData.data;
  }
};

export const getPageData = async (slug) => {
  try {
    const response = await apiClient.get(`/pages-data/${slug}`);
    return response.data?.data?.getpagedetails || null;
  } catch (error) {
    throw error;
  }
};

export const getEventsData = async () => {
  try {
    const response = await apiClient.get('/events');
    return response.data?.data || response.data;
  } catch (error) {
    return clientEventsData.data;
  }
};

export const submitFeedback = async ({ feedback_desc, user_token, feedback_image }) => {
  if (!feedback_image) {
    const response = await apiClient.post('/feedback-process', {
      feedback_desc,
      user_token: user_token || '',
    });
    return response.data;
  }

  const formData = new FormData();
  formData.append('feedback_desc', String(feedback_desc || ''));
  if (user_token) {
    formData.append('user_token', String(user_token));
  }
  const filename = String(feedback_image).split('/').pop() || 'feedback.jpg';
  const ext = filename.split('.').pop()?.toLowerCase();
  const type = ext === 'png' ? 'image/png' : 'image/jpeg';
  formData.append('feedback_image', {
    uri: String(feedback_image),
    name: filename,
    type,
  });
  const baseUrl = apiClient.defaults.baseURL || 'https://snehagraphicssolutions.com/api';
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `${baseUrl}/feedback-process`);
    xhr.setRequestHeader('Accept', 'application/json');
    xhr.onload = () => {
      try {
        const json = JSON.parse(xhr.responseText || '{}');
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve(json);
        } else {
          reject(new Error(json?.message || `Failed (${xhr.status})`));
        }
      } catch {
        reject(new Error('Invalid server response'));
      }
    };
    xhr.onerror = () => reject(new Error('Network error while uploading feedback'));
    xhr.send(formData);
  });
};
