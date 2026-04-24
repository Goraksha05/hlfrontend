import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';

/* ================================================================
   STATE → CITY MAP
   ================================================================ */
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
  "Puducherry": ["Puducherry", "Karaikal"],
};

/* ================================================================
   HELPERS
   ================================================================ */

/** Build a WhatsApp deep-link with pre-filled message */
const buildWhatsAppUrl = (post) => {
  const phones = post?.user_id?.companyphone || [];
  const raw = phones[0] || null;
  if (!raw) return null;
  const digits = raw.replace(/\D/g, '');
  const number = digits.startsWith('91') && digits.length === 12 ? digits : `91${digits.slice(-10)}`;
  if (number.length < 12) return null;

  const price = post.price
    ? post.price >= 10000000
      ? `₹${(post.price / 10000000).toFixed(2)} Cr`
      : post.price >= 100000
      ? `₹${(post.price / 100000).toFixed(1)} L`
      : `₹${Number(post.price).toLocaleString('en-IN')}`
    : 'Price on Request';

  const text =
    `Hi, I am interested in your property listed on Homelan:\n` +
    `*${post.title}*\n` +
    `📍 ${post.location || post.city}\n` +
    `💰 ${price}${post.listingType === 'Rent' ? '/mo' : ''}\n\n` +
    `Could you please share more details?`;

  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
};

/**
 * Detect whether the Web Contact Picker API is available.
 * It's supported on Android Chrome 80+ and Safari iOS 16+.
 * It ONLY works in a secure context (HTTPS or localhost) and
 * must be triggered by a user gesture — not on page load.
 */
const isContactPickerSupported = () =>
  typeof navigator !== 'undefined' &&
  'contacts' in navigator &&
  'ContactsManager' in window;

/** Normalise a raw phone string to 10 digits */
const normalisePhone = (raw = '') => {
  const digits = raw.replace(/\D/g, '');
  // Strip country code if present
  if (digits.startsWith('91') && digits.length === 12) return digits.slice(2);
  if (digits.startsWith('0') && digits.length === 11) return digits.slice(1);
  return digits.slice(-10);
};

/* ================================================================
   SVG ICONS
   ================================================================ */
const WhatsAppIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" style={{ flexShrink: 0 }}>
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

const ContactIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" style={{ flexShrink: 0 }}>
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" strokeLinecap="round" />
  </svg>
);

const CheckIcon = ({ size = 13 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const SendIcon = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <line x1="22" y1="2" x2="11" y2="13" />
    <polygon points="22 2 15 22 11 13 2 9 22 2" />
  </svg>
);

/* ================================================================
   AUTOFILL PILL — shows which fields were filled from contacts
   ================================================================ */
const AutofillBadge = ({ fields }) => {
  if (!fields || fields.length === 0) return null;
  return (
    <span className="enq-autofill-badge">
      <CheckIcon size={11} />
      Auto-filled: {fields.join(', ')}
    </span>
  );
};

/* ================================================================
   MAIN COMPONENT
   ================================================================ */
const EnquiryModal = ({ post, postId: postIdProp, onClose }) => {
  // Accept either a full post object OR a bare postId string (e.g. from Home.js)
  const resolvedPostId =
    (post && typeof post === 'object' ? post._id : null) ||
    (typeof post === 'string' ? post : null) ||
    postIdProp ||
    null;

  const whatsappUrl = (post && typeof post === 'object' && post._id)
    ? buildWhatsAppUrl(post)
    : null;
  const ownerName = (post && typeof post === 'object')
    ? post?.user_id?.name || null
    : null;

  const [formData, setFormData] = useState({
    name: '', contact: '', email: '',
    state: '', city: '', message: '',
    postId: resolvedPostId || '',
  });
  const [submitted, setSubmitted]         = useState(false);
  const [loading, setLoading]             = useState(false);
  const [contactLoading, setContactLoad]  = useState(false);
  const [autofillFields, setAutofillFields] = useState([]);    // which fields were auto-filled
  const [contactSupported]                = useState(isContactPickerSupported);

  useEffect(() => {
    if (resolvedPostId) {
      setFormData(prev => ({ ...prev, postId: resolvedPostId }));
    }
  }, [resolvedPostId]);

  const cityOptions = useMemo(() => stateCityMap[formData.state] || [], [formData.state]);

  const isFormValid = useMemo(() => {
    const emailOk = !formData.email.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim());
    return (
      formData.name.trim().length >= 2 &&
      /^\d{10}$/.test(formData.contact.trim()) &&
      formData.state && formData.city && formData.postId && emailOk
    );
  }, [formData]);

  const handleChange = ({ target: { name, value } }) =>
    setFormData(prev => ({
      ...prev,
      [name]: value,
      ...(name === 'state' ? { city: '' } : {}),
    }));

  /* ── Web Contact Picker ─────────────────────────────────────── */
  const handleContactPicker = useCallback(async () => {
    if (!isContactPickerSupported()) return;

    setContactLoad(true);
    try {
      const properties = ['name', 'tel', 'email'];

      // Check which properties are actually supported
      const supported = await navigator.contacts.getProperties();
      const available = properties.filter(p => supported.includes(p));

      if (available.length === 0) {
        toast.info('Contact info not available on this device.');
        return;
      }

      // Opens the native contact picker — user must explicitly choose a contact
      const results = await navigator.contacts.select(available, { multiple: false });

      if (!results || results.length === 0) return; // user cancelled

      const contact = results[0];
      const filled  = [];

      const updates = {};

      // Name
      const rawName = contact.name?.[0] || '';
      if (rawName.trim()) {
        updates.name = rawName.trim();
        filled.push('Name');
      }

      // Phone — pick first valid 10-digit number
      const rawPhones = contact.tel || [];
      for (const ph of rawPhones) {
        const norm = normalisePhone(ph);
        if (/^\d{10}$/.test(norm)) {
          updates.contact = norm;
          filled.push('Contact');
          break;
        }
      }

      // Email — pick first entry
      const rawEmail = contact.email?.[0] || '';
      if (rawEmail.trim()) {
        updates.email = rawEmail.trim();
        filled.push('Email');
      }

      if (Object.keys(updates).length === 0) {
        toast.info('No usable information found in the selected contact.');
        return;
      }

      setFormData(prev => ({ ...prev, ...updates }));
      setAutofillFields(filled);
      toast.success(`Auto-filled: ${filled.join(', ')}`);
    } catch (err) {
      if (err.name === 'AbortError') return; // user cancelled picker — silently ignore
      console.error('Contact picker error:', err);
      toast.error('Could not access contacts. Please fill in manually.');
    } finally {
      setContactLoad(false);
    }
  }, []);

  /* ── Form Submit ────────────────────────────────────────────── */
  const submitForm = async (e) => {
    e.preventDefault();
    if (!isFormValid || loading) return;
    setLoading(true);
    try {
      const payload = {
        name: formData.name.trim(),
        contact: formData.contact.trim(),
        state: formData.state,
        city: formData.city,
        postId: formData.postId,
        source: 'Website',
        ...(formData.email.trim() && { email: formData.email.trim() }),
        ...(formData.message.trim() && { message: formData.message.trim() }),
      };
      const res    = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/enquiry`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await res.json();
      if (res.ok) {
        toast.success('Enquiry submitted! The owner will contact you soon.');
        setSubmitted(true);
      } else {
        toast.error(result.errors?.[0]?.msg || result.error || 'Failed to submit enquiry');
      }
    } catch (err) {
      console.error('Enquiry error:', err);
      toast.error('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  /* ── Render ─────────────────────────────────────────────────── */
  return (
    <>
      <style>{`
        /* ── Overlay & Card ── */
        .enq-overlay {
          position: fixed; inset: 0; z-index: 2000;
          background: rgba(10,22,40,0.65); backdrop-filter: blur(5px);
          display: flex; align-items: center; justify-content: center; padding: 16px;
          animation: enqFadeIn 0.2s ease;
        }
        @keyframes enqFadeIn { from{opacity:0} to{opacity:1} }

        .enq-card {
          background: #fff; border-radius: 22px;
          width: 100%; max-width: 490px; max-height: 94vh;
          overflow-y: auto; overflow-x: hidden;
          box-shadow: 0 28px 72px rgba(0,0,0,0.24);
          animation: enqSlide 0.26s cubic-bezier(0.4,0,0.2,1);
          scrollbar-width: thin; scrollbar-color: #e2e8f0 transparent;
        }
        .enq-card::-webkit-scrollbar { width: 4px; }
        .enq-card::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 2px; }
        @keyframes enqSlide { from{opacity:0;transform:translateY(28px)} to{opacity:1;transform:none} }

        /* ── Header ── */
        .enq-hdr {
          background: linear-gradient(135deg, #0a1628 0%, #162d5a 100%);
          padding: 22px 24px 20px; position: relative; flex-shrink: 0;
        }
        .enq-hdr-row { display: flex; align-items: center; gap: 12px; margin-bottom: 4px; }
        .enq-hdr-icon {
          width: 40px; height: 40px; background: rgba(229,196,90,0.14);
          border-radius: 12px; display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
        }
        .enq-hdr-titles { flex: 1; }
        .enq-hdr-title { font-size: 1.05rem; font-weight: 700; color: #fff; margin: 0 0 2px; line-height: 1.3; }
        .enq-hdr-sub { font-size: 0.78rem; color: rgba(255,255,255,0.52); margin: 0; }
        .enq-hdr-close {
          position: absolute; top: 16px; right: 16px;
          background: rgba(255,255,255,0.1); border: none; border-radius: 50%;
          width: 32px; height: 32px; cursor: pointer;
          display: flex; align-items: center; justify-content: center;
          color: rgba(255,255,255,0.75); transition: background 0.18s;
        }
        .enq-hdr-close:hover { background: rgba(255,255,255,0.2); }

        /* ── Contact Autofill Banner (mobile only) ── */
        .enq-contact-banner {
          margin: 18px 20px 0;
          background: linear-gradient(135deg, #eef2ff 0%, #e0e7ff 100%);
          border: 1.5px solid #c7d2fe;
          border-radius: 14px; padding: 14px 16px;
          display: flex; align-items: center; gap: 12px;
          cursor: pointer; transition: box-shadow 0.2s, transform 0.15s;
          position: relative; overflow: hidden;
          text-decoration: none;
        }
        .enq-contact-banner::before {
          content: ''; position: absolute; inset: 0;
          background: rgba(99,102,241,0.04); opacity: 0; transition: opacity 0.2s;
        }
        .enq-contact-banner:hover { box-shadow: 0 4px 16px rgba(99,102,241,0.18); transform: translateY(-1px); }
        .enq-contact-banner:hover::before { opacity: 1; }
        .enq-contact-banner:active { transform: translateY(0); }

        .enq-cb-icon {
          width: 44px; height: 44px; flex-shrink: 0;
          background: linear-gradient(135deg, #6366f1, #4f46e5);
          border-radius: 12px; display: flex; align-items: center; justify-content: center;
          color: #fff; box-shadow: 0 4px 12px rgba(99,102,241,0.35);
        }
        .enq-cb-text { flex: 1; min-width: 0; }
        .enq-cb-title { font-size: 0.85rem; font-weight: 700; color: #3730a3; margin-bottom: 2px; }
        .enq-cb-sub   { font-size: 0.75rem; color: #6366f1; line-height: 1.4; }
        .enq-cb-arrow {
          flex-shrink: 0;
          width: 28px; height: 28px; background: rgba(99,102,241,0.12);
          border-radius: 50%; display: flex; align-items: center; justify-content: center;
          color: #4f46e5;
        }
        .enq-cb-loading {
          width: 18px; height: 18px; flex-shrink: 0;
          border: 2px solid rgba(99,102,241,0.25); border-top-color: #4f46e5;
          border-radius: 50%; animation: enqSpin 0.65s linear infinite;
        }

        /* ── Autofill badge on filled fields ── */
        .enq-autofill-badge {
          display: inline-flex; align-items: center; gap: 4px;
          font-size: 0.7rem; font-weight: 600; color: #059669;
          background: #d1fae5; border-radius: 100px;
          padding: 2px 8px; margin-left: 6px; vertical-align: middle;
        }
        .enq-field-row { display: flex; align-items: center; margin-bottom: 4px; }
        .enq-input-wrap { position: relative; }
        .enq-autofilled .enq-i,
        .enq-autofilled .enq-s {
          border-color: #6ee7b7 !important;
          background: #f0fdf4 !important;
          padding-right: 32px;
        }
        .enq-field-tick {
          position: absolute; right: 10px; top: 50%; transform: translateY(-50%);
          color: #059669; pointer-events: none;
        }

        /* ── WhatsApp Banner ── */
        .enq-wa {
          margin: 16px 20px 0;
          background: #f0fdf4; border: 1.5px solid #86efac; border-radius: 14px;
          padding: 13px 15px; display: flex; align-items: center; gap: 12px;
        }
        .enq-wa-icon {
          width: 42px; height: 42px; background: #25d366; border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0; color: #fff;
        }
        .enq-wa-copy { flex: 1; min-width: 0; }
        .enq-wa-t { font-size: 0.82rem; font-weight: 700; color: #166534; margin-bottom: 2px; }
        .enq-wa-s { font-size: 0.74rem; color: #15803d; }
        .enq-wa-btn {
          display: inline-flex; align-items: center; gap: 7px;
          padding: 9px 15px; background: #25d366; color: #fff;
          border: none; border-radius: 10px; font-size: 0.81rem; font-weight: 700;
          cursor: pointer; text-decoration: none; white-space: nowrap; flex-shrink: 0;
          transition: background 0.18s, transform 0.14s; font-family: inherit;
        }
        .enq-wa-btn:hover { background: #1ebe5d; color: #fff; transform: translateY(-1px); }

        /* ── Divider ── */
        .enq-sep {
          display: flex; align-items: center; gap: 10px;
          margin: 16px 20px 0; font-size: 0.72rem; color: #9ca3af; font-weight: 600; letter-spacing: 0.4px;
        }
        .enq-sep::before, .enq-sep::after { content: ''; flex: 1; height: 1px; background: #e5e7eb; }

        /* ── Form Body ── */
        .enq-body { padding: 16px 20px 22px; }

        .enq-note {
          display: flex; align-items: flex-start; gap: 8px;
          background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 10px;
          padding: 9px 12px; margin-bottom: 16px; font-size: 0.78rem; color: #166534;
        }

        .enq-field { margin-bottom: 13px; }
        .enq-lbl { display: block; font-size: 0.76rem; font-weight: 600; color: #374151; margin-bottom: 4px; }
        .enq-opt { font-weight: 400; color: #9ca3af; font-size: 0.7rem; margin-left: 4px; }

        .enq-i, .enq-s, .enq-ta {
          width: 100%; padding: 10px 12px;
          border: 1.5px solid #e5e7eb; border-radius: 10px;
          font-size: 0.87rem; color: #111827; background: #f9fafb; outline: none;
          transition: border-color 0.18s, box-shadow 0.18s, background 0.18s;
          box-sizing: border-box; font-family: inherit;
        }
        .enq-i:focus, .enq-s:focus, .enq-ta:focus {
          border-color: #6366f1; box-shadow: 0 0 0 3px rgba(99,102,241,0.1); background: #fff;
        }
        .enq-i::placeholder, .enq-ta::placeholder { color: #9ca3af; }
        .enq-s:disabled { opacity: 0.45; cursor: not-allowed; }
        .enq-ta { resize: vertical; min-height: 68px; }

        .enq-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }

        /* ── Submit Button ── */
        .enq-sub {
          width: 100%; padding: 12px;
          background: linear-gradient(135deg, #0a1628 0%, #1a3a6b 100%);
          color: #fff; border: none; border-radius: 12px;
          font-size: 0.9rem; font-weight: 700; cursor: pointer;
          display: flex; align-items: center; justify-content: center; gap: 8px;
          transition: opacity 0.18s, transform 0.14s; margin-top: 6px; font-family: inherit;
        }
        .enq-sub:hover:not(:disabled) { opacity: 0.9; transform: translateY(-1px); }
        .enq-sub:disabled { opacity: 0.38; cursor: not-allowed; transform: none; }

        .enq-spin {
          width: 15px; height: 15px;
          border: 2px solid rgba(255,255,255,0.28); border-top-color: #fff;
          border-radius: 50%; animation: enqSpin 0.65s linear infinite;
        }
        @keyframes enqSpin { to { transform: rotate(360deg); } }

        /* ── Success Screen ── */
        .enq-ok { padding: 36px 24px; text-align: center; }
        .enq-ok-icon {
          width: 68px; height: 68px; background: #ecfdf5; border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          font-size: 2.2rem; margin: 0 auto 16px;
          animation: enqPop 0.38s cubic-bezier(0.34,1.56,0.64,1);
        }
        @keyframes enqPop { from{transform:scale(0.3);opacity:0} to{transform:scale(1);opacity:1} }
        .enq-ok-title { font-size: 1.15rem; font-weight: 700; color: #0a1628; margin-bottom: 8px; }
        .enq-ok-sub { font-size: 0.84rem; color: #6b7280; margin-bottom: 22px; line-height: 1.6; }
        .enq-ok-acts { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; }
        .enq-ok-close {
          padding: 10px 24px; background: #0a1628; color: #fff;
          border: none; border-radius: 10px; font-size: 0.87rem; font-weight: 600;
          cursor: pointer; transition: opacity 0.18s; font-family: inherit;
        }
        .enq-ok-close:hover { opacity: 0.82; }
        .enq-ok-wa {
          display: inline-flex; align-items: center; gap: 7px;
          padding: 10px 20px; background: #25d366; color: #fff;
          border: none; border-radius: 10px; font-size: 0.87rem; font-weight: 600;
          cursor: pointer; text-decoration: none; transition: background 0.18s; font-family: inherit;
        }
        .enq-ok-wa:hover { background: #1ebe5d; color: #fff; }

        /* ── Privacy note ── */
        .enq-privacy {
          font-size: 0.69rem; color: #9ca3af; text-align: center;
          margin-top: 14px; line-height: 1.5; padding: 0 4px;
        }
        .enq-privacy a { color: #6366f1; text-decoration: none; }
        .enq-privacy a:hover { text-decoration: underline; }
      `}</style>

      <div className="enq-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
        <div className="enq-card">

          {/* ═══════════ HEADER ═══════════ */}
          <div className="enq-hdr">
            <div className="enq-hdr-row">
              <div className="enq-hdr-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#e5c45a" strokeWidth="2.5">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                </svg>
              </div>
              <div className="enq-hdr-titles">
                <p className="enq-hdr-title">Contact Property Owner</p>
                <p className="enq-hdr-sub">
                  {ownerName ? `Listed by ${ownerName}` : 'No registration needed — open to everyone'}
                </p>
              </div>
            </div>
            <button className="enq-hdr-close" onClick={onClose} aria-label="Close">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>

          {submitted ? (
            /* ═══════════ SUCCESS ═══════════ */
            <div className="enq-ok">
              <div className="enq-ok-icon">✅</div>
              <div className="enq-ok-title">Enquiry Submitted!</div>
              <div className="enq-ok-sub">
                Thank you, <strong>{formData.name}</strong>!<br />
                The owner will reach you at <strong>{formData.contact}</strong> shortly.
              </div>
              <div className="enq-ok-acts">
                <button className="enq-ok-close" onClick={onClose}>Done</button>
                {whatsappUrl && (
                  <a className="enq-ok-wa" href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                    <WhatsAppIcon size={15} /> Also Chat on WhatsApp
                  </a>
                )}
              </div>
            </div>

          ) : (
            <>
              {/* ═══════════ MOBILE AUTOFILL BANNER ═══════════ */}
              {contactSupported && (
                <button
                  className="enq-contact-banner"
                  onClick={handleContactPicker}
                  disabled={contactLoading}
                  type="button"
                  aria-label="Auto-fill from phone contacts"
                >
                  <div className="enq-cb-icon">
                    <ContactIcon size={20} />
                  </div>
                  <div className="enq-cb-text">
                    <div className="enq-cb-title">
                      {autofillFields.length > 0 ? '✓ Details auto-filled from contacts' : 'Use my contact details'}
                    </div>
                    <div className="enq-cb-sub">
                      {autofillFields.length > 0
                        ? `Filled: ${autofillFields.join(', ')} — tap to change`
                        : 'Tap to pick your info from your phone contacts'}
                    </div>
                  </div>
                  {contactLoading
                    ? <div className="enq-cb-loading" />
                    : (
                      <div className="enq-cb-arrow">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                          <polyline points="9 18 15 12 9 6"/>
                        </svg>
                      </div>
                    )
                  }
                </button>
              )}

              {/* ═══════════ WHATSAPP QUICK-CONNECT ═══════════ */}
              {whatsappUrl && (
                <div className="enq-wa">
                  <div className="enq-wa-icon"><WhatsAppIcon size={20} /></div>
                  <div className="enq-wa-copy">
                    <div className="enq-wa-t">Chat instantly on WhatsApp</div>
                    <div className="enq-wa-s">Start a direct conversation with the owner</div>
                  </div>
                  <a
                    className="enq-wa-btn"
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <WhatsAppIcon size={14} /> Open Chat
                  </a>
                </div>
              )}

              {/* Separator */}
              {(contactSupported || whatsappUrl) && (
                <div className="enq-sep">or fill the form below</div>
              )}

              {/* ═══════════ FORM ═══════════ */}
              <div className="enq-body">
                {!contactSupported && !whatsappUrl && (
                  <div className="enq-note">
                    <span>🔓</span>
                    <span>No registration needed — anyone can enquire about a property.</span>
                  </div>
                )}

                <form onSubmit={submitForm} noValidate>

                  {/* Name */}
                  <div className="enq-field">
                    <div className="enq-field-row">
                      <label className="enq-lbl" style={{ margin: 0 }}>Your Name</label>
                      {autofillFields.includes('Name') && <AutofillBadge fields={['Name']} />}
                    </div>
                    <div className={`enq-input-wrap ${autofillFields.includes('Name') ? 'enq-autofilled' : ''}`}>
                      <input
                        type="text" name="name" className="enq-i"
                        placeholder="Enter your full name"
                        value={formData.name} onChange={handleChange}
                        autoComplete="name" required
                      />
                      {autofillFields.includes('Name') && (
                        <span className="enq-field-tick"><CheckIcon size={13} /></span>
                      )}
                    </div>
                  </div>

                  {/* Contact */}
                  <div className="enq-field">
                    <div className="enq-field-row">
                      <label className="enq-lbl" style={{ margin: 0 }}>Contact Number</label>
                      {autofillFields.includes('Contact') && <AutofillBadge fields={['Contact']} />}
                    </div>
                    <div className={`enq-input-wrap ${autofillFields.includes('Contact') ? 'enq-autofilled' : ''}`}>
                      <input
                        type="tel" name="contact" className="enq-i"
                        placeholder="10-digit mobile number"
                        value={formData.contact} onChange={handleChange}
                        maxLength={10} autoComplete="tel" required
                      />
                      {autofillFields.includes('Contact') && (
                        <span className="enq-field-tick"><CheckIcon size={13} /></span>
                      )}
                    </div>
                  </div>

                  {/* Email */}
                  <div className="enq-field">
                    <div className="enq-field-row">
                      <label className="enq-lbl" style={{ margin: 0 }}>
                        Email Address <span className="enq-opt">(optional)</span>
                      </label>
                      {autofillFields.includes('Email') && <AutofillBadge fields={['Email']} />}
                    </div>
                    <div className={`enq-input-wrap ${autofillFields.includes('Email') ? 'enq-autofilled' : ''}`}>
                      <input
                        type="email" name="email" className="enq-i"
                        placeholder="you@example.com"
                        value={formData.email} onChange={handleChange}
                        autoComplete="email"
                      />
                      {autofillFields.includes('Email') && (
                        <span className="enq-field-tick"><CheckIcon size={13} /></span>
                      )}
                    </div>
                  </div>

                  {/* State + City */}
                  <div className="enq-row enq-field">
                    <div>
                      <label className="enq-lbl">State</label>
                      <div className="enq-input-wrap">
                        <select name="state" className="enq-s" value={formData.state} onChange={handleChange} required>
                          <option value="">Select State</option>
                          {Object.keys(stateCityMap).map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="enq-lbl">City</label>
                      <div className="enq-input-wrap">
                        <select name="city" className="enq-s" value={formData.city}
                          onChange={handleChange} disabled={!formData.state} required>
                          <option value="">Select City</option>
                          {cityOptions.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Message */}
                  <div className="enq-field">
                    <label className="enq-lbl">
                      Message <span className="enq-opt">(optional)</span>
                    </label>
                    <textarea
                      name="message" className="enq-ta"
                      placeholder="Any specific questions or requirements…"
                      value={formData.message} onChange={handleChange} maxLength={1000}
                    />
                  </div>

                  {/* Submit */}
                  <button type="submit" className="enq-sub" disabled={!isFormValid || loading}>
                    {loading
                      ? <><div className="enq-spin" /> Submitting…</>
                      : <><SendIcon size={14} /> Send Enquiry</>
                    }
                  </button>

                  {/* Privacy note */}
                  {contactSupported && (
                    <p className="enq-privacy">
                      🔒 Contact details are only used to fill this form and are never stored separately.
                      See our <a href="/privacy" target="_blank" rel="noopener noreferrer">Privacy Policy</a>.
                    </p>
                  )}
                </form>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default EnquiryModal;