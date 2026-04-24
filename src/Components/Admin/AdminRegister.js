import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminAuthService from "../../Services/AdminAuthService";

const AdminRegister = () => {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        name: "",
        username: "",
        email: "",
        phone: "",
        password: "",
    });

    const [errors, setErrors] = useState([]);
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrors([]);
        setSuccess("");
        setLoading(true);

        try {
            const result = await AdminAuthService.registerAdmin(form);

            if (result.success) {
                setSuccess(`Admin account created for ${result.admin.name}`);
                setForm({ name: "", username: "", email: "", phone: "", password: "" });
            } else if (result.errors) {
                setErrors(result.errors.map(err => err.message));
            } else {
                setErrors([result.error || "Registration failed"]);
            }
        } catch (err) {
            setErrors(["An unexpected error occurred. Please try again."]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <style>{`
                .ar-wrap { max-width: 500px; margin: 0 auto; }
                .ar-card { background: white; border-radius: 16px; border: 1px solid #e2e8f0; padding: 32px; }
                .ar-title { font-family: 'Playfair Display', Georgia, serif; font-size: 1.4rem; font-weight: 700; color: #0a1628; margin-bottom: 6px; }
                .ar-sub { font-size: 0.84rem; color: #94a3b8; margin-bottom: 24px; }
                .ar-field { margin-bottom: 16px; }
                .ar-label { display: block; font-size: 0.8rem; font-weight: 600; color: #374151; margin-bottom: 6px; }
                .ar-input { width: 100%; padding: 10px 14px; border: 1.5px solid #e2e8f0; border-radius: 10px; font-size: 0.88rem; font-family: 'DM Sans', sans-serif; outline: none; box-sizing: border-box; transition: border-color 0.2s; }
                .ar-input:focus { border-color: #c9a227; }
                .ar-submit { width: 100%; padding: 11px; background: linear-gradient(135deg, #0a1628, #1a3a5c); color: white; border: none; border-radius: 10px; font-size: 0.9rem; font-weight: 700; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: opacity 0.2s; margin-top: 4px; }
                .ar-submit:hover { opacity: 0.9; }
                .ar-submit:disabled { opacity: 0.6; cursor: not-allowed; }
                .ar-error { background: #fff1f2; border: 1px solid #fecaca; border-radius: 10px; padding: 12px 16px; margin-bottom: 16px; }
                .ar-error-item { font-size: 0.82rem; color: #dc2626; }
                .ar-success { background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 10px; padding: 12px 16px; font-size: 0.84rem; color: #16a34a; margin-bottom: 16px; }
                .ar-back { background: none; border: none; color: #94a3b8; font-size: 0.84rem; cursor: pointer; font-family: 'DM Sans', sans-serif; margin-bottom: 20px; display: flex; align-items: center; gap: 4px; padding: 0; }
                .ar-back:hover { color: #0a1628; }
            `}</style>

            <div className="ar-wrap">
                <button className="ar-back" onClick={() => navigate('/admin/dashboard')}>
                    ← Back to Dashboard
                </button>

                <div className="ar-card">
                    <div className="ar-title">Create Admin Account</div>
                    <div className="ar-sub">New admin will have full access to the admin panel.</div>

                    {errors.length > 0 && (
                        <div className="ar-error">
                            {errors.map((err, i) => (
                                <div key={i} className="ar-error-item">• {err}</div>
                            ))}
                        </div>
                    )}

                    {success && <div className="ar-success">✅ {success}</div>}

                    <form onSubmit={handleSubmit}>
                        <div className="ar-field">
                            <label className="ar-label">Full Name</label>
                            <input className="ar-input" type="text" name="name" value={form.name} onChange={handleChange} placeholder="John Doe" required />
                        </div>
                        <div className="ar-field">
                            <label className="ar-label">Username</label>
                            <input className="ar-input" type="text" name="username" value={form.username} onChange={handleChange} placeholder="johndoe" required />
                        </div>
                        <div className="ar-field">
                            <label className="ar-label">Email</label>
                            <input className="ar-input" type="email" name="email" value={form.email} onChange={handleChange} placeholder="john@example.com" required />
                        </div>
                        <div className="ar-field">
                            <label className="ar-label">Phone (10 digits)</label>
                            <input className="ar-input" type="tel" name="phone" value={form.phone} onChange={handleChange} placeholder="9876543210" required />
                        </div>
                        <div className="ar-field">
                            <label className="ar-label">Password</label>
                            <input className="ar-input" type="password" name="password" value={form.password} onChange={handleChange} placeholder="Min 8 chars, uppercase, lowercase & number" required />
                        </div>
                        <button className="ar-submit" type="submit" disabled={loading}>
                            {loading ? "Creating..." : "Create Admin"}
                        </button>
                    </form>
                </div>
            </div>
        </>
    );
};

export default AdminRegister;