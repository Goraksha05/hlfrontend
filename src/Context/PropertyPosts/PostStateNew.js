// PostStateNew.js — Enhanced with filter support
import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import PostContext from './PostContext';
import { useAuth } from '../Authorisation/ContextWithoutOTP';

const BACKEND_BASE = process.env.REACT_APP_API_URL;
const API_BASE = `${BACKEND_BASE}/api`;
const PostState = ({ children }) => {
  const [statePosts,   setStatePosts]   = useState([]);
  const [loading,      setLoading]      = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [filters,      setFilters]      = useState({});
  const { isAuthenticated } = useAuth();

  const getToken = () => localStorage.getItem('token');

  /* ── Fetch Posts (with optional filters) ──────────────────── */
  const fetchPosts = useCallback(async (customFilters = {}) => {
    setLoading(true);
    try {
      const token = getToken();
      const params = new URLSearchParams();

      const active = { ...filters, ...customFilters };
      Object.entries(active).forEach(([k, v]) => {
        if (v !== '' && v !== undefined && v !== null) params.append(k, v);
      });

      const headers = token ? { 'auth-token': token } : {};

      const res = await axios.get(`${API_BASE}/posts?${params.toString()}`, { headers });
      setStatePosts(res.data.posts || []);
    } catch (err) {
      console.error('fetchPosts error:', err.response?.data || err.message);
      // Don't show toast for unauthenticated browse — just show empty
      if (err.response?.status !== 401) {
        toast.error('Failed to load listings. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  }, [filters]);

  /* ── Auto-fetch on mount and auth change ──────────────────── */
  useEffect(() => {
    fetchPosts();
  }, [isAuthenticated, fetchPosts]);

  /* ── Update Filters & re-fetch ────────────────────────────── */
  const updateFilters = useCallback((newFilters) => {
    setFilters(prev => {
      const merged = { ...prev, ...newFilters };
      // Clear empty values
      Object.keys(merged).forEach(k => {
        if (merged[k] === '' || merged[k] === undefined) delete merged[k];
      });
      return merged;
    });
    // Fetch with new filters immediately
    setTimeout(() => fetchPosts(newFilters), 0);
  }, [fetchPosts]);

  /* ── Submit Property Post ─────────────────────────────────── */
  const submitPropertyPost = async ({ title, location, city, price, description, photos, ...rest }) => {
    setIsSubmitting(true);
    try {
      const token = getToken();
      if (!token) {
        toast.error('Please sign in to post a property.');
        return { success: false };
      }

      const files = Array.from(photos instanceof FileList ? photos : (photos || []));
      if (files.length === 0) {
        toast.error('Please upload at least one photo.');
        return { success: false };
      }

      const formData = new FormData();
      formData.append('title', title);
      formData.append('location', location);
      formData.append('city', city || location);
      formData.append('price', price);
      formData.append('description', description);

      // Append extra fields
      Object.entries(rest).forEach(([k, v]) => {
        if (v !== undefined && v !== '' && v !== null) {
          if (Array.isArray(v)) {
            v.forEach(item => formData.append(k, item));
          } else {
            formData.append(k, v);
          }
        }
      });

      files.forEach(file => formData.append('files', file));

      const response = await axios.post(`${API_BASE}/posts`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'auth-token': token,
        },
      });

      toast.success('🎉 Property listed successfully!');
      await fetchPosts();
      return { success: true, data: response.data };
    } catch (error) {
      const msg = error.response?.data?.error || error.response?.data?.message || 'Failed to post property. Please try again.';
      toast.error(msg);
      return { success: false, error };
    } finally {
      setIsSubmitting(false);
    }
  };

  /* ── Delete Post ──────────────────────────────────────────── */
  const deletePost = async (id) => {
    const token = getToken();
    if (!token) { toast.error('Authentication required.'); return; }
    try {
      await axios.delete(`${API_BASE}/posts/${id}`, {
        headers: { 'auth-token': token },
      });
      setStatePosts(prev => prev.filter(p => p._id !== id));
      toast.success('Listing removed successfully.');
    } catch (err) {
      toast.error('Failed to remove listing. Please try again.');
    }
  };

  /* ── Toggle Like ──────────────────────────────────────────── */
  const toggleLike = async (id) => {
    const token = getToken();
    if (!token) return;
    try {
      await axios.put(`${API_BASE}/posts/like/${id}`, {}, {
        headers: { 'auth-token': token },
      });
    } catch {}
  };

  /* ── Toggle Save ──────────────────────────────────────────── */
  const toggleSave = async (id) => {
    const token = getToken();
    if (!token) return;
    try {
      await axios.put(`${API_BASE}/posts/save/${id}`, {}, {
        headers: { 'auth-token': token },
      });
    } catch {}
  };

  return (
    <PostContext.Provider value={{
      statePosts,
      loading,
      isSubmitting,
      filters,
      fetchPosts,
      updateFilters,
      submitPropertyPost,
      deletePost,
      toggleLike,
      toggleSave,
    }}>
      {children}
    </PostContext.Provider>
  );
};

export default PostState;