// PostState.js
import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import PostContext from './PostContext';
// import { useAuth } from '../Authorisation/AuthContext';
import { useAuth } from '../Authorisation/ContextWithoutOTP';

const PostState = ({ children }) => {
    const [statePosts, setStatePosts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { isAuthenticated } = useAuth();

    const API_BASE = 'http://localhost:5000/api';

    const getToken = () => localStorage.getItem('token');

    // const uploadImage = async (file) => {
    //     const formData = new FormData();
    //     formData.append('file', file);

    //     const response = await axios.post(`${API_BASE}/upload`, formData, {
    //         headers: {
    //             'Content-Type': 'multipart/form-data',
    //         },
    //     });

    //     return {
    //         url: response.data.url,
    //         type: response.data.resource_type || 'image',
    //     };
    // };

    const submitPropertyPost = async ({ title, location, city, price, description, photos }) => {
        setIsSubmitting(true);

        try {
            const token = getToken();
            if (!token) {
                toast.error("Authentication token missing!");
                return { success: false };
            }

            if (!photos || !(photos instanceof FileList || Array.isArray(photos))) {
                toast.error("Please select at least one photo.");
                return { success: false };
            }

            const filesArray = Array.from(photos);

            if (filesArray.length === 0) {
                toast.error("Please upload at least one photo.");
                return { success: false };
            }

            // Upload files via multipart — backend createPost expects req.files, not media in body
            const formData = new FormData();
            formData.append('title', title);
            formData.append('location', location);
            formData.append('city', city || location); // city is required by backend
            formData.append('price', price);
            formData.append('description', description);
            filesArray.forEach((file) => formData.append('files', file));

            const response = await axios.post(
                `${API_BASE}/posts`,            // ✅ correct endpoint: POST /api/posts
                formData,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                        'auth-token': token,
                    },
                }
            );

            toast.success("Property posted successfully!");
            fetchPosts();
            return { success: true, data: response.data };
        } catch (error) {
            console.error('Failed to submit property:', error);
            toast.error("Failed to post property.");
            return { success: false, error };
        } finally {
            setIsSubmitting(false);
        }
    };

    const fetchPosts = useCallback(async () => {
        const token = getToken();
        if (!token) {
            toast.error("Authentication token missing!");
            return;
        }

        setLoading(true);
        try {
            const res = await axios.get(`${API_BASE}/posts`, {   // ✅ correct endpoint: GET /api/posts
                headers: { 'auth-token': token },
            });
            // Backend returns { success, posts, pagination } — extract posts array
            setStatePosts(res.data.posts || []);
        } catch (err) {
            console.error(err.response?.data || err.message);
            toast.error("Failed to fetch posts!");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (isAuthenticated) {
            fetchPosts();
        }
    }, [isAuthenticated, fetchPosts]);

    const deletePost = async (id) => {
        const token = getToken();
        if (!token) {
            toast.error("Authentication token missing!");
            return;
        }

        try {
            const res = await axios.delete(`${API_BASE}/posts/${id}`, {  // ✅ correct endpoint: DELETE /api/posts/:id
                headers: {
                    'auth-token': token,
                },
            });
            console.log("Delete success:", res.data);

            setStatePosts(prev => prev.filter(post => post._id !== id));
            toast.success("Post deleted!");
        } catch (err) {
            console.error("Delete error:", err);
            toast.error("Failed to delete post!");
        }
    };

    return (
        <PostContext.Provider value={{
            statePosts,
            loading,
            isSubmitting,
            fetchPosts,
            submitPropertyPost,
            deletePost,
        }}>
            {children}
        </PostContext.Provider>
    );
};

export default PostState;