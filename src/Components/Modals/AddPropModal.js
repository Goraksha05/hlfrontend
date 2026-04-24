import React, { useState, useEffect, useContext } from 'react';
import imageCompression from 'browser-image-compression';
import PostContext from '../../Context/PropertyPosts/PostContext';
import { useAuth } from '../../Context/Authorisation/ContextWithoutOTP';
import { STATE_CITY_DATA } from '../../Data/Cities';
import './AddPropModal.css';

const CATEGORIES = ['Apartment', 'Villa', 'Plot', 'Commercial', 'PG/Co-living', 'Row House', 'Farm House', 'Office Space', 'Shop/Showroom'];
const LISTING_TYPES = ['Sale', 'Rent', 'PG', 'Lease'];
const FURNISHING_OPTIONS = ['Unfurnished', 'Semi-Furnished', 'Fully Furnished'];
const POSSESSION_OPTIONS = ['Ready to Move', 'Under Construction', '1-3 Months', '3-6 Months', '6-12 Months'];
const AMENITY_OPTIONS = ['Lift', 'Security', 'Power Backup', 'Swimming Pool', 'Gym', 'Club House', 'Play Area', 'Garden', 'CCTV', 'Wi-Fi', 'Parking', 'Intercom', 'Gas Pipeline'];
// const CITIES           = ['Mumbai', 'Pune', 'Nagpur', 'Nashik', 'Bangalore', 'Delhi', 'Hyderabad', 'Chennai', 'Kolkata', 'Noida', 'Gurgaon', 'Ahmedabad'];
const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000';

/* ── Helpers ──────────────────────────────────────────────────── */
const normalisePhone = (raw = '') => {
  const d = raw.replace(/\D/g, '');
  if (d.startsWith('91') && d.length === 12) return d.slice(2);
  if (d.startsWith('0') && d.length === 11) return d.slice(1);
  return d.slice(-10);
};

const isValid10 = (val) => /^\d{10}$/.test((val || '').trim());

const WhatsAppIcon = ({ size = 15, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={color} style={{ flexShrink: 0 }}>
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

/* ── WhatsApp Section Component ───────────────────────────────── */
/*
  Logic:
  1. If user already has companyphone[0] → pre-fill, mark as "already set", allow editing
  2. Else if user has phone (registration number) → offer "Is this your WhatsApp?" prompt
  3. Owner can always type a different number
  4. On form submit the confirmed number is saved to companyphone via PUT /api/profile/me
*/
const WhatsAppSection = ({ value, onChange, regPhone, existingWaPhone, error }) => {
  // wa_mode: 'reg'  = using registration number
  //          'custom' = custom number typed
  //          'none'   = skip / not provided
  const [mode, setMode] = useState(() => {
    if (existingWaPhone) return 'custom';            // already set — pre-fill
    if (regPhone) return 'ask';               // ask if reg number is WA
    return 'custom';
  });
  const [confirmed, setConfirmed] = useState(false); // reg phone confirmed as WA

  // On first render, if existingWaPhone is known, seed the value
  useEffect(() => {
    if (existingWaPhone && !value) {
      onChange(normalisePhone(existingWaPhone));
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleConfirmReg = (yes) => {
    if (yes) {
      setMode('reg');
      setConfirmed(true);
      onChange(normalisePhone(regPhone));
    } else {
      setMode('custom');
      onChange('');
    }
  };

  const handleUseCustom = () => {
    setMode('custom');
    setConfirmed(false);
    onChange('');
  };

  const displayPhone = regPhone ? `+91 ${normalisePhone(regPhone)}` : '';

  return (
    <div className="apm-wa-section">
      {/* Header */}
      <div className="apm-wa-header">
        <div className="apm-wa-header-icon">
          <WhatsAppIcon size={17} color="#fff" />
        </div>
        <div>
          <div className="apm-wa-header-title">WhatsApp Contact</div>
          <div className="apm-wa-header-sub">Buyers will chat with you directly on WhatsApp</div>
        </div>
        {value && isValid10(value) && (
          <div className="apm-wa-set-badge">✓ Set</div>
        )}
      </div>

      {/* Status: already has a WA number saved */}
      {existingWaPhone && (
        <div className="apm-wa-existing">
          <span className="apm-wa-existing-dot" />
          WhatsApp already set: <strong>+91 {normalisePhone(existingWaPhone)}</strong>
          <button type="button" className="apm-wa-change-btn" onClick={handleUseCustom}>
            Change
          </button>
        </div>
      )}

      {/* Ask if reg phone is WhatsApp */}
      {mode === 'ask' && (
        <div className="apm-wa-ask">
          <div className="apm-wa-ask-text">
            Is <strong>{displayPhone}</strong> your WhatsApp number?
            <span className="apm-wa-ask-hint">(number used at registration)</span>
          </div>
          <div className="apm-wa-ask-btns">
            <button type="button" className="apm-wa-ask-yes" onClick={() => handleConfirmReg(true)}>
              <WhatsAppIcon size={13} color="#fff" /> Yes, use this
            </button>
            <button type="button" className="apm-wa-ask-no" onClick={() => handleConfirmReg(false)}>
              No, I'll enter another
            </button>
          </div>
        </div>
      )}

      {/* Confirmed: using reg phone */}
      {mode === 'reg' && confirmed && (
        <div className="apm-wa-confirmed">
          <span style={{ color: '#25d366', fontSize: '1rem' }}>✓</span>
          <span>Using <strong>{displayPhone}</strong> as your WhatsApp</span>
          <button type="button" className="apm-wa-change-btn" onClick={handleUseCustom}>
            Use different number
          </button>
        </div>
      )}

      {/* Custom input */}
      {mode === 'custom' && (
        <div className="apm-wa-input-wrap">
          <span className="apm-wa-prefix">
            <WhatsAppIcon size={14} color="#25d366" />
            +91
          </span>
          <input
            type="tel"
            className={`apm-wa-input ${error ? 'apm-wa-input-err' : value && isValid10(value) ? 'apm-wa-input-ok' : ''}`}
            placeholder="10-digit WhatsApp number"
            value={value}
            onChange={e => onChange(e.target.value.replace(/\D/g, '').slice(0, 10))}
            maxLength={10}
            autoComplete="tel"
          />
          {value && isValid10(value) && (
            <span className="apm-wa-tick">✓</span>
          )}
        </div>
      )}

      {/* Validation error */}
      {error && <div className="apm-wa-error">{error}</div>}

      {/* Skip link */}
      {mode !== 'ask' && !value && (
        <div className="apm-wa-skip">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2">
            <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          WhatsApp is optional but strongly recommended — it increases buyer responses by 3×
        </div>
      )}
    </div>
  );
};

/* ================================================================
   MAIN MODAL
   ================================================================ */
const AddPropertyModal = ({ isOpen, onClose }) => {
  const { isSubmitting, submitPropertyPost } = useContext(PostContext);
  const { user } = useAuth();

  const [step, setStep] = useState(1);
  const [errors, setErrors] = useState({});

  // Derive owner's existing WhatsApp (companyphone[0]) and registration phone
  const existingWaPhone = user?.companyphone?.[0] || '';
  const regPhone = user?.phone || '';

  const [form, setForm] = useState({
    title: '', location: '', city: '', state: '', price: '', priceUnit: 'Total',
    description: '', listingType: 'Sale', category: 'Apartment',
    bedrooms: '', bathrooms: '', area: '', areaUnit: 'sqft',
    furnishing: '', parking: '', facing: '', ageOfConstruction: '', possessionStatus: '',
    negotiable: false, amenities: [], tags: '',
    visibility: 'free',
    whatsappNumber: '',    // NEW — will be saved to companyphone on submit
  });

  const [mediaFiles, setMediaFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [savingWa, setSavingWa] = useState(false);

  if (!isOpen) return null;

  /* ── Handlers ─────────────────────────────────────────────── */
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleWaChange = (val) => {
    setForm(prev => ({ ...prev, whatsappNumber: val }));
    if (errors.whatsappNumber) setErrors(prev => ({ ...prev, whatsappNumber: '' }));
  };

  const toggleAmenity = (a) => {
    setForm(prev => ({
      ...prev,
      amenities: prev.amenities.includes(a)
        ? prev.amenities.filter(x => x !== a)
        : [...prev.amenities, a],
    }));
  };

  const handleImages = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length + mediaFiles.length > 10) { alert('Maximum 10 photos allowed'); return; }
    setUploading(true);
    const compressed = [], newPreviews = [];
    for (const file of files) {
      try {
        const comp = await imageCompression(file, { maxSizeMB: 0.8, maxWidthOrHeight: 1280, useWebWorker: true });
        compressed.push(comp);
        newPreviews.push(URL.createObjectURL(comp));
      } catch {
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

  /* ── Validation ───────────────────────────────────────────── */
  const validate = (targetStep = step) => {
    const e = {};
    if (targetStep === 1) {
      if (!form.title.trim()) e.title = 'Title is required';
      if (!form.location.trim()) e.location = 'Location is required';
      if (!form.price || isNaN(form.price)) e.price = 'Valid price is required';
      if (!form.description.trim()) e.description = 'Description is required';
      // WhatsApp: if entered, must be valid 10-digit
      if (form.whatsappNumber && !isValid10(form.whatsappNumber)) {
        e.whatsappNumber = 'Please enter a valid 10-digit WhatsApp number';
      }
    }
    if (targetStep === 3 && mediaFiles.length === 0) e.media = 'At least 1 photo required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  /* ── Save WhatsApp number to user profile ─────────────────── */
  const saveWhatsAppToProfile = async (waNumber) => {
    if (!waNumber || !isValid10(waNumber)) return; // nothing to save
    // Skip if same as already-set companyphone[0]
    if (normalisePhone(existingWaPhone) === waNumber) return;

    const token = localStorage.getItem('token');
    if (!token) return;

    setSavingWa(true);
    try {
      await fetch(`${API_BASE}/api/profile/me`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'auth-token': token },
        body: JSON.stringify({ companyphone: [waNumber] }),
      });
    } catch (err) {
      console.warn('Could not save WhatsApp to profile:', err);
      // Non-fatal — post still goes through
    } finally {
      setSavingWa(false);
    }
  };

  /* ── Submit ───────────────────────────────────────────────── */
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate(1) || !validate(3)) return;

    // Save WA number to profile in parallel (fire and forget)
    if (form.whatsappNumber) {
      saveWhatsAppToProfile(form.whatsappNumber);
    }

    const result = await submitPropertyPost({
      ...form,
      price: Number(form.price),
      bedrooms: form.bedrooms ? Number(form.bedrooms) : undefined,
      bathrooms: form.bathrooms ? Number(form.bathrooms) : undefined,
      area: form.area ? Number(form.area) : undefined,
      tags: form.tags
        ? form.tags.split(',').map(t => t.trim()).filter(Boolean)
        : [],
      photos: mediaFiles,
    });

    if (result?.success) {
      previews.forEach(URL.revokeObjectURL);
      onClose();
    }
  };

  const TOTAL_STEPS = 3;
  const progress = (step / TOTAL_STEPS) * 100;

  return (
    <>
      <div className="apm-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
        <div className="apm-modal">

          {/* ── Header ── */}
          <div className="apm-header">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <div className="apm-title">List Your Property</div>
                <div className="apm-subtitle">
                  Step {step} of {TOTAL_STEPS} — {step === 1 ? 'Basic Info' : step === 2 ? 'Property Details' : 'Photos & Publish'}
                </div>
              </div>
              <button
                onClick={onClose}
                style={{ background: '#f8fafc', border: 'none', borderRadius: '50%', width: 34, height: 34, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#475569' }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
            <div className="apm-progress-bar">
              <div className="apm-progress-fill" style={{ width: `${progress}%` }} />
            </div>
            <div className="apm-steps">
              {['Basic Info', 'Details', 'Photos'].map((s, i) => (
                <div
                  key={s}
                  className={`apm-step ${i + 1 === step ? 'active' : i + 1 < step ? 'done' : ''}`}
                  onClick={() => i + 1 < step && setStep(i + 1)}
                >
                  {i + 1 < step ? '✓ ' : `${i + 1}. `}{s}
                </div>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="apm-body">

              {/* ════════════ STEP 1: BASIC INFO ════════════ */}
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
                    <input
                      className={`apm-input ${errors.title ? 'err' : ''}`}
                      name="title" value={form.title} onChange={handleChange}
                      placeholder="e.g. 3BHK Spacious Flat in Bandra West" maxLength={200}
                    />
                    {errors.title && <div className="apm-err-msg">{errors.title}</div>}
                    <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: 4 }}>{form.title.length}/200</div>
                  </div>

                  <div className="apm-row">
                    <label className="apm-label">Locality / Address <span className="apm-required">*</span></label>
                    <input
                      className={`apm-input ${errors.location ? 'err' : ''}`}
                      name="location" value={form.location} onChange={handleChange}
                      placeholder="e.g. Sector 12, Bandra West"
                    />
                    {errors.location && <div className="apm-err-msg">{errors.location}</div>}
                  </div>

                  <div className="apm-grid2">
                    <div className="apm-row">
                      <label className="apm-label">City</label>

                      <select
                        className="apm-select"
                        name="city"
                        value={form.city}
                        onChange={(e) => {
                          const selectedCity = e.target.value;

                          let foundState = '';

                          Object.keys(STATE_CITY_DATA).forEach((state) => {
                            if (STATE_CITY_DATA[state].includes(selectedCity)) {
                              foundState = state;
                            }
                          });

                          setForm(prev => ({
                            ...prev,
                            city: selectedCity,
                            state: foundState
                          }));
                        }}
                      >
                        <option value="">Select City</option>

                        {Object.keys(STATE_CITY_DATA)
                          .sort((a, b) => a.localeCompare(b))
                          .map((state) => (
                            <optgroup key={state} label={state}>
                              {STATE_CITY_DATA[state]
                                .sort((a, b) => a.localeCompare(b))
                                .map((city) => (
                                  <option key={city} value={city}>
                                    {city}
                                  </option>
                                ))}
                            </optgroup>
                          ))}
                      </select>
                    </div>

                    <div className="apm-row">
                      <label className="apm-label">State</label>
                      <input
                        className="apm-input"
                        name="state"
                        value={form.state}
                        readOnly
                        placeholder="Auto-filled"
                      />
                    </div>
                  </div>

                  <div className="apm-grid2">
                    <div className="apm-row">
                      <label className="apm-label">Price <span className="apm-required">*</span></label>
                      <input
                        className={`apm-input ${errors.price ? 'err' : ''}`}
                        name="price" type="number" value={form.price} onChange={handleChange}
                        placeholder="Amount in ₹" min={0}
                      />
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
                    <textarea
                      className={`apm-textarea ${errors.description ? 'err' : ''}`}
                      name="description" value={form.description} onChange={handleChange}
                      placeholder="Describe the property — location highlights, nearby landmarks, unique features..."
                      rows={4} style={{ resize: 'vertical' }}
                    />
                    {errors.description && <div className="apm-err-msg">{errors.description}</div>}
                  </div>

                  {/* ══════════════════════════════════════
                      WHATSAPP NUMBER — Basic Info Step
                      ══════════════════════════════════════ */}
                  <WhatsAppSection
                    value={form.whatsappNumber}
                    onChange={handleWaChange}
                    regPhone={regPhone}
                    existingWaPhone={existingWaPhone}
                    error={errors.whatsappNumber}
                  />
                </>
              )}

              {/* ════════════ STEP 2: DETAILS ════════════ */}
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
                        <button
                          key={a} type="button"
                          className={`apm-amenity-chip ${form.amenities.includes(a) ? 'selected' : ''}`}
                          onClick={() => toggleAmenity(a)}
                        >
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

              {/* ════════════ STEP 3: MEDIA ════════════ */}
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
                          {i === 0 && (
                            <div style={{ position: 'absolute', bottom: 4, left: 4, background: '#c9a227', color: '#0a1628', fontSize: '0.65rem', fontWeight: 700, padding: '2px 6px', borderRadius: 4 }}>
                              COVER
                            </div>
                          )}
                          <button type="button" className="apm-preview-rm" onClick={() => removeImage(i)}>✕</button>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="apm-row" style={{ marginTop: 16 }}>
                    <label className="apm-label">Tags <span style={{ fontWeight: 400, color: '#94a3b8', fontSize: '0.78rem' }}>(comma separated)</span></label>
                    <input className="apm-input" name="tags" value={form.tags} onChange={handleChange} placeholder="e.g. sea view, garden facing, corner unit" />
                  </div>

                  {/* WhatsApp summary on final step */}
                  {(form.whatsappNumber && isValid10(form.whatsappNumber)) ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 10, padding: '10px 14px', marginTop: 8, fontSize: '0.81rem', color: '#166534' }}>
                      <WhatsAppIcon size={14} color="#25d366" />
                      <span>WhatsApp: <strong>+91 {form.whatsappNumber}</strong> — buyers can reach you directly</span>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 10, padding: '10px 14px', marginTop: 8, fontSize: '0.81rem', color: '#92400e' }}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
                      <span>No WhatsApp set — <button type="button" style={{ background: 'none', border: 'none', color: '#b45309', fontWeight: 700, cursor: 'pointer', padding: 0, fontFamily: 'inherit', fontSize: 'inherit', textDecoration: 'underline' }} onClick={() => setStep(1)}>go back to add one</button></span>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* ── Footer ── */}
            <div className="apm-footer">
              <button type="button" className="apm-btn-prev" onClick={() => step > 1 ? setStep(s => s - 1) : onClose()}>
                {step === 1 ? 'Cancel' : '← Back'}
              </button>
              {step < TOTAL_STEPS ? (
                <button type="button" className="apm-btn-next" onClick={() => { if (validate()) setStep(s => s + 1); }}>
                  Next →
                </button>
              ) : (
                <button type="submit" className="apm-btn-next" disabled={isSubmitting || uploading || savingWa}>
                  {isSubmitting ? '⏳ Listing...' : savingWa ? '⏳ Saving...' : '🚀 Publish Listing'}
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