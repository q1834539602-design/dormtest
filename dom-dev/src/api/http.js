import axios from 'axios';

const service = axios.create({
  baseURL: 'http://localhost:8080',
  timeout: 10000,
});

// 请求拦截器：自动附带 JWT Token
service.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('dorm_auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// 响应拦截器：统一错误处理（新API格式: { error, message, body, success }）
service.interceptors.response.use(
  (response) => {
    const res = response.data;
    if (res.error !== undefined) {
      if (res.error !== 0) {
        return Promise.reject(new Error(res.message || '服务器错误'));
      }
      return res.body !== undefined ? res.body : res;
    }
    // 兼容旧格式 { code, msg, data }
    if (res.code !== undefined && res.code !== 200) {
      return Promise.reject(new Error(res.msg || '服务器错误'));
    }
    return res.data !== undefined ? res.data : res;
  },
  (error) => {
    console.error('API Error:', error.message);
    return Promise.reject(error);
  },
);

export default service;

