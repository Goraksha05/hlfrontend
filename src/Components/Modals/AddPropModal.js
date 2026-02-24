import React, { useState, useContext } from 'react';
import imageCompression from 'browser-image-compression';
import PostContext from '../../Context/PropertyPosts/PostContext';
// import { useAuth } from '../../Context/Authorisation/AuthContext';

const CATEGORIES = ['Apartment', 'Villa', 'Plot', 'Commercial', 'PG/Co-living', 'Row House', 'Farm House', 'Office Space', 'Shop/Showroom'];
const LISTING_TYPES = ['Sale', 'Rent', 'PG', 'Lease'];
const FURNISHING_OPTIONS = ['Unfurnished', 'Semi-Furnished', 'Fully Furnished'];
const POSSESSION_OPTIONS = ['Ready to Move', 'Under Construction', '1-3 Months', '3-6 Months', '6-12 Months'];
const AMENITY_OPTIONS = ['Lift', 'Security', 'Power Backup', 'Swimming Pool', 'Gym', 'Club House', 'Play Area', 'Garden', 'CCTV', 'Wi-Fi', 'Parking', 'Intercom', 'Gas Pipeline'];

const CITIES = ['Mumbai', 'Pune', 'Nagpur', 'Nashik', 'Bangalore', 'Delhi', 'Hyderabad', 'Chennai', 'Kolkata', 'Noida', 'Gurgaon', 'Ahmedabad'];

const AddPropertyModal = ({ isOpen, onClose }) => {
  const { isSubmitting, submitPropertyPost } = useContext(PostContext);
  // const { user } = useAuth();
  const [step, setStep] = useState(1); // 1: basic, 2: details, 3: media
  const [errors, setErrors] = useState({});

  const [form, setForm] = useState({
    title: '', location: '', city: '', state: '', price: '', priceUnit: 'Total',
    description: '', listingType: 'Sale', category: 'Apartment',
    bedrooms: '', bathrooms: '', area: '', areaUnit: 'sqft',
    furnishing: '', parking: '', facing: '', ageOfConstruction: '', possessionStatus: '',
    negotiable: false, amenities: [], tags: '',
    visibility: 'free',
  });
  const [mediaFiles, setMediaFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [uploading, setUploading] = useState(false);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const toggleAmenity = (a) => {
    setForm(prev => ({
      ...prev,
      amenities: prev.amenities.includes(a)
        ? prev.amenities.filter(x => x !== a)
        : [...prev.amenities, a]
    }));
  };

  const handleImages = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length + mediaFiles.length > 10) {
      alert('Maximum 10 photos allowed'); return;
    }
    setUploading(true);
    const compressed = [];
    const newPreviews = [];
    for (const file of files) {
      try {
        const comp = await imageCompression(file, {
          maxSizeMB: 0.8, maxWidthOrHeight: 1280, useWebWorker: true
        });
        compressed.push(comp);
        newPreviews.push(URL.createObjectURL(comp));
      } catch (err) {
        console.error('Compression error:', err);
        compressed.push(file);
        newPreviews.push(URL.createObjectURL(file));
      }
    }
    setMediaFiles(prev => [...prev, ...compressed]);
    setPreviews(prev => [...prev, ...newPreviews]);
    setUploading(false);
  };

  const removeImage = (idx) => {
    URL.revokeObjectURL(previews[idx]);
    setMediaFiles(prev => prev.filter((_, i) => i !== idx));
    setPreviews(prev => prev.filter((_, i) => i !== idx));
  };

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = 'Title is required';
    if (!form.location.trim()) e.location = 'Location is required';
    if (!form.price || isNaN(form.price)) e.price = 'Valid price is required';
    if (!form.description.trim()) e.description = 'Description is required';
    if (step === 3 && mediaFiles.length === 0) e.media = 'At least 1 photo required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const result = await submitPropertyPost({
      ...form,
      price: Number(form.price),
      bedrooms: form.bedrooms ? Number(form.bedrooms) : undefined,
      bathrooms: form.bathrooms ? Number(form.bathrooms) : undefined,
      area: form.area ? Number(form.area) : undefined,
      tags: form.tags
        ? form.tags.split(',').map(t => t.trim()).filter(Boolean)
        : [],
      photos: mediaFiles   // 🔥 THIS IS THE FIX
    });

    if (result.success) {
      previews.forEach(URL.revokeObjectURL);
      onClose();
    }
  };

  const TOTAL_STEPS = 3;
  const progress = (step / TOTAL_STEPS) * 100;

  return (
    <>
      <style>{`
        .apm-overlay { position: fixed; inset: 0; background: rgba(10,22,40,0.8); backdrop-filter: blur(8px); z-index: 2000; display: flex; align-items: center; justify-content: center; padding: 20px; }
        .apm-modal { background: white; border-radius: 20px; width: 100%; max-width: 640px; max-height: 90vh; overflow-y: auto; box-shadow: 0 32px 80px rgba(0,0,0,0.3); display: flex; flex-direction: column; }
        .apm-header { padding: 20px 24px 0; border-bottom: 1px solid #f1f5f9; padding-bottom: 16px; }
        .apm-title { font-family: 'Playfair Display', Georgia, serif; font-size: 1.3rem; font-weight: 700; color: #0a1628; }
        .apm-subtitle { font-size: 0.82rem; color: #64748b; margin-top: 3px; }
        .apm-progress-bar { height: 3px; background: #e2e8f0; border-radius: 2px; margin: 14px 0 0; overflow: hidden; }
        .apm-progress-fill { height: 100%; background: linear-gradient(90deg, #c9a227, #e5c45a); transition: width 0.3s ease; }
        .apm-steps { display: flex; gap: 0; margin: 0 -24px; padding: 12px 24px 0; border-bottom: 1px solid #f1f5f9; }
        .apm-step { flex: 1; text-align: center; font-size: 0.78rem; font-weight: 600; padding: 8px 4px; cursor: pointer; color: #94a3b8; border-bottom: 2.5px solid transparent; transition: all 0.2s; }
        .apm-step.done { color: #10b981; }
        .apm-step.active { color: #0a1628; border-bottom-color: #c9a227; }
        .apm-body { padding: 20px 24px; flex: 1; overflow-y: auto; }
        .apm-row { margin-bottom: 14px; }
        .apm-label { font-size: 0.82rem; font-weight: 600; color: #374151; margin-bottom: 6px; display: block; }
        .apm-required { color: #ef4444; margin-left: 2px; }
        .apm-input, .apm-select, .apm-textarea {
          width: 100%; padding: 11px 14px; border: 1.5px solid #e2e8f0; border-radius: 10px;
          font-size: 0.9rem; outline: none; transition: all 0.2s; background: white;
          color: #0f172a; font-family: 'DM Sans', sans-serif; box-sizing: border-box;
        }
        .apm-input:focus, .apm-select:focus, .apm-textarea:focus { border-color: #c9a227; box-shadow: 0 0 0 3px rgba(201,162,39,0.1); }
        .apm-input.err, .apm-select.err, .apm-textarea.err { border-color: #ef4444; }
        .apm-err-msg { font-size: 0.75rem; color: #ef4444; margin-top: 4px; }
        .apm-grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
        .apm-grid3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px; }
        @media (max-width: 480px) { .apm-grid2 { grid-template-columns: 1fr; } .apm-grid3 { grid-template-columns: 1fr 1fr; } }
        .apm-amenity-grid { display: flex; flex-wrap: wrap; gap: 8px; }
        .apm-amenity-chip { padding: 6px 12px; border-radius: 100px; font-size: 0.8rem; font-weight: 500; border: 1.5px solid #e2e8f0; cursor: pointer; transition: all 0.2s; background: white; font-family: 'DM Sans', sans-serif; }
        .apm-amenity-chip.selected { border-color: #c9a227; background: rgba(201,162,39,0.08); color: #92720f; }
        .apm-upload-area { border: 2px dashed #e2e8f0; border-radius: 12px; padding: 24px; text-align: center; cursor: pointer; transition: all 0.2s; background: #f8fafc; }
        .apm-upload-area:hover { border-color: #c9a227; background: rgba(201,162,39,0.04); }
        .apm-upload-icon { font-size: 2rem; margin-bottom: 8px; }
        .apm-upload-text { font-size: 0.88rem; color: #64748b; }
        .apm-upload-hint { font-size: 0.75rem; color: #94a3b8; margin-top: 4px; }
        .apm-previews { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-top: 12px; }
        @media (max-width: 400px) { .apm-previews { grid-template-columns: repeat(3, 1fr); } }
        .apm-preview { position: relative; aspect-ratio: 1; border-radius: 8px; overflow: hidden; }
        .apm-preview img { width: 100%; height: 100%; object-fit: cover; }
        .apm-preview-rm { position: absolute; top: 4px; right: 4px; width: 22px; height: 22px; background: rgba(0,0,0,0.7); border: none; border-radius: 50%; cursor: pointer; display: flex; align-items: center; justify-content: center; color: white; font-size: 0.65rem; }
        .apm-footer { padding: 16px 24px; border-top: 1px solid #f1f5f9; display: flex; gap: 10px; justify-content: space-between; align-items: center; }
        .apm-btn-prev { background: white; border: 1.5px solid #e2e8f0; color: #374151; padding: 11px 20px; border-radius: 10px; font-size: 0.88rem; font-weight: 600; cursor: pointer; transition: all 0.2s; font-family: 'DM Sans', sans-serif; }
        .apm-btn-prev:hover { border-color: #94a3b8; }
        .apm-btn-next { background: linear-gradient(135deg,#0a1628,#1a3a5c); color: white; border: none; padding: 11px 24px; border-radius: 10px; font-size: 0.88rem; font-weight: 700; cursor: pointer; transition: all 0.2s; font-family: 'DM Sans', sans-serif; flex: 1; max-width: 200px; }
        .apm-btn-next:hover:not(:disabled) { opacity: 0.9; transform: translateY(-1px); }
        .apm-btn-next:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }
      `}</style>

      <div className="apm-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
        <div className="apm-modal">
          <div className="apm-header">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <div className="apm-title">List Your Property</div>
                <div className="apm-subtitle">Step {step} of {TOTAL_STEPS} — {step === 1 ? 'Basic Info' : step === 2 ? 'Property Details' : 'Photos & Publish'}</div>
              </div>
              <button onClick={onClose} style={{ background: '#f8fafc', border: 'none', borderRadius: '50%', width: 34, height: 34, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#475569' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
              </button>
            </div>
            <div className="apm-progress-bar"><div className="apm-progress-fill" style={{ width: `${progress}%` }} /></div>
            <div className="apm-steps">
              {['Basic Info', 'Details', 'Photos'].map((s, i) => (
                <div key={s} className={`apm-step ${i + 1 === step ? 'active' : i + 1 < step ? 'done' : ''}`} onClick={() => i + 1 < step && setStep(i + 1)}>
                  {i + 1 < step ? '✓ ' : `${i + 1}. `}{s}
                </div>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="apm-body">
              {/* ── Step 1: Basic Info ── */}
              {step === 1 && (
                <>
                  <div className="apm-grid2">
                    <div className="apm-row">
                      <label className="apm-label">Listing Type <span className="apm-required">*</span></label>
                      <select className="apm-select" name="listingType" value={form.listingType} onChange={handleChange}>
                        {LISTING_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </div>
                    <div className="apm-row">
                      <label className="apm-label">Category <span className="apm-required">*</span></label>
                      <select className="apm-select" name="category" value={form.category} onChange={handleChange}>
                        {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                  </div>

                  <div className="apm-row">
                    <label className="apm-label">Property Title <span className="apm-required">*</span></label>
                    <input className={`apm-input ${errors.title ? 'err' : ''}`} name="title" value={form.title} onChange={handleChange} placeholder="e.g. 3BHK Spacious Flat in Bandra West" maxLength={200} />
                    {errors.title && <div className="apm-err-msg">{errors.title}</div>}
                    <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: 4 }}>{form.title.length}/200</div>
                  </div>

                  <div className="apm-row">
                    <label className="apm-label">Locality / Address <span className="apm-required">*</span></label>
                    <input className={`apm-input ${errors.location ? 'err' : ''}`} name="location" value={form.location} onChange={handleChange} placeholder="e.g. Sector 12, Bandra West" />
                    {errors.location && <div className="apm-err-msg">{errors.location}</div>}
                  </div>

                  <div className="apm-grid2">
                    <div className="apm-row">
                      <label className="apm-label">City</label>
                      <select className="apm-select" name="city" value={form.city} onChange={handleChange}>
                        <option value="">Select City</option>
                        {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                    <div className="apm-row">
                      <label className="apm-label">State</label>
                      <input className="apm-input" name="state" value={form.state} onChange={handleChange} placeholder="e.g. Maharashtra" />
                    </div>
                  </div>

                  <div className="apm-grid2">
                    <div className="apm-row">
                      <label className="apm-label">Price <span className="apm-required">*</span></label>
                      <input className={`apm-input ${errors.price ? 'err' : ''}`} name="price" type="number" value={form.price} onChange={handleChange} placeholder="Amount in ₹" min={0} />
                      {errors.price && <div className="apm-err-msg">{errors.price}</div>}
                    </div>
                    <div className="apm-row">
                      <label className="apm-label">Price Unit</label>
                      <select className="apm-select" name="priceUnit" value={form.priceUnit} onChange={handleChange}>
                        <option value="Total">Total Price</option>
                        <option value="PerSqFt">Per Sq.Ft</option>
                        <option value="PerMonth">Per Month</option>
                      </select>
                    </div>
                  </div>

                  <div className="apm-row" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <input type="checkbox" id="negotiable" name="negotiable" checked={form.negotiable} onChange={handleChange} style={{ width: 16, height: 16, cursor: 'pointer' }} />
                    <label htmlFor="negotiable" style={{ fontSize: '0.88rem', color: '#374151', cursor: 'pointer', margin: 0 }}>Price is Negotiable</label>
                  </div>

                  <div className="apm-row">
                    <label className="apm-label">Description <span className="apm-required">*</span></label>
                    <textarea className={`apm-textarea ${errors.description ? 'err' : ''}`} name="description" value={form.description} onChange={handleChange} placeholder="Describe the property — location highlights, nearby landmarks, unique features..." rows={4} style={{ resize: 'vertical' }} />
                    {errors.description && <div className="apm-err-msg">{errors.description}</div>}
                  </div>
                </>
              )}

              {/* ── Step 2: Details ── */}
              {step === 2 && (
                <>
                  <div className="apm-grid3">
                    <div className="apm-row">
                      <label className="apm-label">Bedrooms</label>
                      <select className="apm-select" name="bedrooms" value={form.bedrooms} onChange={handleChange}>
                        <option value="">–</option>
                        {[1, 2, 3, 4, 5, 6].map(n => <option key={n} value={n}>{n}{n === 6 ? '+' : ''} BHK</option>)}
                      </select>
                    </div>
                    <div className="apm-row">
                      <label className="apm-label">Bathrooms</label>
                      <select className="apm-select" name="bathrooms" value={form.bathrooms} onChange={handleChange}>
                        <option value="">–</option>
                        {[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n}</option>)}
                      </select>
                    </div>
                    <div className="apm-row">
                      <label className="apm-label">Area (sqft)</label>
                      <input className="apm-input" name="area" type="number" value={form.area} onChange={handleChange} placeholder="e.g. 1200" min={0} />
                    </div>
                  </div>

                  <div className="apm-grid2">
                    <div className="apm-row">
                      <label className="apm-label">Furnishing</label>
                      <select className="apm-select" name="furnishing" value={form.furnishing} onChange={handleChange}>
                        <option value="">Select</option>
                        {FURNISHING_OPTIONS.map(f => <option key={f} value={f}>{f}</option>)}
                      </select>
                    </div>
                    <div className="apm-row">
                      <label className="apm-label">Possession</label>
                      <select className="apm-select" name="possessionStatus" value={form.possessionStatus} onChange={handleChange}>
                        <option value="">Select</option>
                        {POSSESSION_OPTIONS.map(p => <option key={p} value={p}>{p}</option>)}
                      </select>
                    </div>
                  </div>

                  <div className="apm-grid2">
                    <div className="apm-row">
                      <label className="apm-label">Parking</label>
                      <select className="apm-select" name="parking" value={form.parking} onChange={handleChange}>
                        <option value="">Select</option>
                        {['None', 'Open', 'Covered', 'Both'].map(p => <option key={p} value={p}>{p}</option>)}
                      </select>
                    </div>
                    <div className="apm-row">
                      <label className="apm-label">Facing</label>
                      <select className="apm-select" name="facing" value={form.facing} onChange={handleChange}>
                        <option value="">Select</option>
                        {['East', 'West', 'North', 'South', 'North-East', 'North-West', 'South-East', 'South-West'].map(f => <option key={f} value={f}>{f}</option>)}
                      </select>
                    </div>
                  </div>

                  <div className="apm-row">
                    <label className="apm-label">Amenities</label>
                    <div className="apm-amenity-grid">
                      {AMENITY_OPTIONS.map(a => (
                        <button key={a} type="button" className={`apm-amenity-chip ${form.amenities.includes(a) ? 'selected' : ''}`} onClick={() => toggleAmenity(a)}>
                          {form.amenities.includes(a) ? '✓ ' : ''}{a}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="apm-row">
                    <label className="apm-label">Visibility</label>
                    <select className="apm-select" name="visibility" value={form.visibility} onChange={handleChange}>
                      <option value="free">Free (Visible to all)</option>
                      <option value="paid">Premium Listing</option>
                    </select>
                  </div>
                </>
              )}

              {/* ── Step 3: Media ── */}
              {step === 3 && (
                <>
                  <label className="apm-upload-area" htmlFor="property-images">
                    <div className="apm-upload-icon">{uploading ? '⏳' : '📸'}</div>
                    <div className="apm-upload-text">{uploading ? 'Compressing images...' : 'Click to upload photos'}</div>
                    <div className="apm-upload-hint">JPG, PNG, WEBP up to 100MB each · Max 10 photos</div>
                    <input id="property-images" type="file" multiple accept="image/*,video/mp4" onChange={handleImages} style={{ display: 'none' }} />
                  </label>
                  {errors.media && <div className="apm-err-msg" style={{ marginTop: 8 }}>{errors.media}</div>}

                  {previews.length > 0 && (
                    <div className="apm-previews">
                      {previews.map((src, i) => (
                        <div key={i} className="apm-preview">
                          <img src={src} alt={`Preview ${i + 1}`} />
                          {i === 0 && <div style={{ position: 'absolute', bottom: 4, left: 4, background: '#c9a227', color: '#0a1628', fontSize: '0.65rem', fontWeight: 700, padding: '2px 6px', borderRadius: 4 }}>COVER</div>}
                          <button type="button" className="apm-preview-rm" onClick={() => removeImage(i)}>✕</button>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="apm-row" style={{ marginTop: 16 }}>
                    <label className="apm-label">Tags (comma separated)</label>
                    <input className="apm-input" name="tags" value={form.tags} onChange={handleChange} placeholder="e.g. sea view, garden facing, corner unit" />
                  </div>
                </>
              )}
            </div>

            <div className="apm-footer">
              <button type="button" className="apm-btn-prev" onClick={() => step > 1 ? setStep(s => s - 1) : onClose()}>
                {step === 1 ? 'Cancel' : '← Back'}
              </button>
              {step < TOTAL_STEPS ? (
                <button type="button" className="apm-btn-next" onClick={() => { if (validate()) setStep(s => s + 1); }}>
                  Next →
                </button>
              ) : (
                <button type="submit" className="apm-btn-next" disabled={isSubmitting || uploading}>
                  {isSubmitting ? '⏳ Listing...' : '🚀 Publish Listing'}
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default AddPropertyModal;