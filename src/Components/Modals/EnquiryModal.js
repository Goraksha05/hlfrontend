import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
// import { useAuth } from '../../Context/Authorisation/AuthContext'; // adjust path as needed
import { useAuth } from '../../Context/Authorisation/ContextWithoutOTP'; // adjust path as needed
import { toast } from 'react-toastify';

const stateCityMap = {
  "Andhra Pradesh": ["Visakhapatnam", "Vijayawada", "Guntur"],
  "Arunachal Pradesh": ["Itanagar", "Tawang", "Ziro"],
  "Assam": ["Guwahati", "Dibrugarh", "Silchar"],
  "Bihar": ["Patna", "Gaya", "Muzaffarpur"],
  "Chhattisgarh": ["Raipur", "Bilaspur", "Durg"],
  "Goa": ["Panaji", "Margao", "Vasco da Gama"],
  "Gujarat": ["Ahmedabad", "Surat", "Vadodara", "Rajkot"],
  "Haryana": ["Gurgaon", "Faridabad", "Panipat"],
  "Himachal Pradesh": ["Shimla", "Dharamshala", "Manali"],
  "Jharkhand": ["Ranchi", "Jamshedpur", "Dhanbad"],
  "Karnataka": ["Bengaluru", "Mysuru", "Hubli"],
  "Kerala": ["Thiruvananthapuram", "Kochi", "Kozhikode"],
  "Madhya Pradesh": ["Bhopal", "Indore", "Jabalpur"],
  "Maharashtra": ["Mumbai", "Pune", "Satara", "Sangli", "Kolhapur", "Solapur", "Raigad", "Ratnagiri", "Sindhudurg", "Nagpur", "Nashik"],
  "Manipur": ["Imphal", "Thoubal"],
  "Meghalaya": ["Shillong", "Tura"],
  "Mizoram": ["Aizawl", "Lunglei"],
  "Nagaland": ["Kohima", "Dimapur"],
  "Odisha": ["Bhubaneswar", "Cuttack", "Puri"],
  "Punjab": ["Ludhiana", "Amritsar", "Jalandhar"],
  "Rajasthan": ["Jaipur", "Udaipur", "Jodhpur", "Kota"],
  "Sikkim": ["Gangtok", "Namchi"],
  "Tamil Nadu": ["Chennai", "Coimbatore", "Madurai", "Salem"],
  "Telangana": ["Hyderabad", "Warangal", "Nizamabad"],
  "Tripura": ["Agartala"],
  "Uttar Pradesh": ["Lucknow", "Kanpur", "Varanasi", "Agra", "Noida"],
  "Uttarakhand": ["Dehradun", "Haridwar", "Nainital"],
  "West Bengal": ["Kolkata", "Howrah", "Durgapur", "Siliguri"],
  "Andaman and Nicobar Islands": ["Port Blair"],
  "Chandigarh": ["Chandigarh"],
  "Dadra and Nagar Haveli and Daman and Diu": ["Daman", "Silvassa"],
  "Delhi": ["New Delhi", "Dwarka", "Rohini"],
  "Jammu and Kashmir": ["Srinagar", "Jammu"],
  "Ladakh": ["Leh", "Kargil"],
  "Lakshadweep": ["Kavaratti"],
  "Puducherry": ["Puducherry", "Karaikal"]
};

const EnquiryModal = ({ postId, onClose }) => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    contact: '',
    state: '',
    city: '',
    postId: postId || '',
  });

  useEffect(() => {
    setFormData(prev => ({ ...prev, postId: postId || '' }));
  }, [postId]);

  const cityOptions = useMemo(() => stateCityMap[formData.state] || [], [formData.state]);

  const isFormValid = useMemo(() => {
    return (
      formData.name.trim() &&
      /^\d{10}$/.test(formData.contact.trim()) &&
      formData.state &&
      formData.city &&
      formData.postId
    );
  }, [formData]);

  const handleChange = ({ target: { name, value } }) => {
    setFormData(prev => ({
      ...prev,
      [name]: value,
      ...(name === 'state' ? { city: '' } : {}) // reset city on state change
    }));
  };

  const submitForm = async (e) => {
    e.preventDefault();
    if (!isFormValid) return;

    try {
      const res = await fetch('http://localhost:5000/api/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const result = await res.json();

      if (res.ok) {
        toast.success('Enquiry submitted!');
        alert('Enquiry submitted successfully!');
        onClose();
      } else {
        alert(result.error || 'Failed to submit enquiry');
      }
    } catch (error) {
      console.error('Enquiry error:', error);
      alert('Something went wrong');
    }
  };

  const goToSignup = () => {
    onClose();
    navigate('/signup');
  };

  return (
    <div className="modal d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}>
      <div className="modal-dialog modal-dialog-centered modal-md">
        <div className="modal-content bg-dark text-white rounded">
          <div className="modal-header border-0">
            <h5 className="modal-title">Enquiry Details</h5>
            <button type="button" className="btn-close btn-close-white" onClick={onClose}></button>
          </div>

          <div className="modal-body">
            {!isAuthenticated ? (
              <div className="text-center">
                <p className="text-warning">You are not registered. Please sign up to send an enquiry.</p>
                <button className="btn btn-outline-light mt-3" onClick={goToSignup}>
                  Interested to sign up?
                </button>
              </div>
            ) : (
              <form onSubmit={submitForm}>
                {/* Name & Contact */}
                <div className="mb-3">
                  <label className="form-label"><strong>Your Name</strong></label>
                  <input
                    type="text"
                    name="name"
                    className="form-control"
                    placeholder="Enter your name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label"><strong>Contact Number</strong></label>
                  <input
                    type="text"
                    name="contact"
                    className="form-control"
                    placeholder="10-digit mobile number"
                    value={formData.contact}
                    onChange={handleChange}
                    required
                  />
                </div>

                {/* State Dropdown */}
                <div className="mb-3">
                  <label className="form-label"><strong>State</strong></label>
                  <select
                    name="state"
                    className="form-select"
                    value={formData.state}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select State</option>
                    {Object.keys(stateCityMap).map((state) => (
                      <option key={state} value={state}>{state}</option>
                    ))}
                  </select>
                </div>

                {/* City Dropdown */}
                <div className="mb-3">
                  <label className="form-label"><strong>City</strong></label>
                  <select
                    name="city"
                    className="form-select"
                    value={formData.city}
                    onChange={handleChange}
                    disabled={!formData.state}
                    required
                  >
                    <option value="">Select City</option>
                    {cityOptions.map((city) => (
                      <option key={city} value={city}>{city}</option>
                    ))}
                  </select>
                </div>

                {/* Submit */}
                <div className="text-center">
                  <button
                    type="submit"
                    className="btn btn-primary w-100"
                    disabled={!isFormValid}
                  >
                    Submit Enquiry
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EnquiryModal;