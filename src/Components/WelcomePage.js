// WelcomePage.js (with AOS)
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FaMapMarkerAlt, FaHome, FaPhone, FaCheckCircle } from 'react-icons/fa';

const WelcomePage = () => {
  const [posts, setPosts] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/posts/all');
      setPosts(res.data.reverse());
    } catch (error) {
      console.error("Failed to load posts:", error);
    }
  };

  const handleEnquiryClick = () => {
    const confirmed = window.confirm("You need to sign up to send an enquiry. Want to register now?");
    if (confirmed) {
      navigate('/signup');
    }
  };

  return (
    <div className="welcome-container">
      {/* Top Bar */}
      <div
        className="d-flex justify-content-between align-items-center p-3 border-bottom"
        style={{ backgroundColor: '#011225' }}
        data-aos="fade-down"
      >
        <h2 className="m-0 text-white fw-bold">
          <span style={{ color: '#c93900' }}>EstaGo</span>
        </h2>
        <button className="btn btn-outline-light btn-sm" onClick={() => navigate('/signup')}>
          Signup
        </button>
      </div>

      {/* Hero Section */}
      <header
        className="text-center py-5"
        style={{ backgroundColor: '#001a33', color: '#ffffff' }}
        data-aos="fade-up"
      >
        <h1 className="fw-bold mb-2">Welcome to EstaGo</h1>
        <p className="tagline">India's Smartest Real Estate Platform for Viewing & Listing Property</p>
      </header>

      {/* Property Listings */}
      <div className="container py-4">
        <div className="row g-4">
          {posts.length === 0 ? (
            <div className="text-center text-white">No posts available</div>
          ) : (
            posts.map((post, idx) => (
              <div
                className="col-12 col-sm-6 col-lg-4"
                key={post._id}
                data-aos="fade-up"
                data-aos-delay={idx * 100} // Staggered effect
              >
                <div
                  className="card property-card shadow-sm h-100 border-2 bg-dark text-white"
                  style={{
                    border: '2px solid white',
                    boxShadow: '0 0 10px rgba(255, 255, 255, 0.3)',
                    borderRadius: '0.5rem'
                  }}
                >
                  <div className="position-relative">
                    <img
                      src={post.media?.[0]?.url || "/default.jpg"}
                      alt={post.title}
                      className="card-img-top"
                      style={{
                        height: '220px',
                        objectFit: 'cover',
                        borderTopLeftRadius: '0.5rem',
                        borderTopRightRadius: '0.5rem'
                      }}
                    />
                    <span className="badge bg-danger position-absolute top-0 end-0 m-2">
                      ₹{post.price}
                    </span>
                  </div>

                  <div className="card-body d-flex flex-column rounded" style={{ backgroundColor: '#011225' }}>
                    <h5 className="card-title d-flex align-items-center mb-2 text-warning">
                      <FaHome className="me-2" />
                      {post.title}
                      <span className="badge bg-success ms-2 d-inline-flex align-items-center">
                        <FaCheckCircle className="me-1" /> Verified
                      </span>
                    </h5>
                    <p className="card-text text-light small">{post.description?.substring(0, 100)}...</p>
                    <p className="text-light small mb-1">
                      <FaMapMarkerAlt className="me-1 text-danger" />
                      {post.location}
                    </p>
                    <div className="px-2 py-1 mb-2 rounded" style={{ backgroundColor: '#001a33', borderLeft: '4px solid #c93900' }}>
                      <span className="text-warning">
                        <FaPhone className="me-2" />
                        {post.user_id?.companyphone?.[0] || 'Contact after signup'}
                      </span>
                    </div>
                    <div className="mt-auto">
                      <span className="badge bg-success mb-2">{post.visibility?.toUpperCase()} LISTING</span>
                      <button className="btn btn-outline-light w-100" onClick={handleEnquiryClick}>
                        Enquiry
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default WelcomePage;
