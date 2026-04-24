import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthService from "../../Services/AdminAuthService";
import { useAuth } from "../../Context/Authorisation/ContextWithoutOTP";

const AdminLogin = () => {

    const navigate = useNavigate();
    const { login } = useAuth();

    const [form, setForm] = useState({
        identifier: "",
        password: ""
    });

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const result = await AuthService.loginAdmin(form);

        if (result.success) {
            await login(result.authtoken, result.user);
            navigate("/admin/dashboard");
        } else {
            alert(result.error);
        }
    };

    return (
        <div className="admin-login">

            <h2>Admin Login</h2>

            <form onSubmit={handleSubmit}>

                <input
                    type="text"
                    name="identifier"
                    placeholder="Email / Username / Phone"
                    onChange={handleChange}
                />

                <input
                    type="password"
                    name="password"
                    placeholder="Password"
                    onChange={handleChange}
                />

                <button type="submit">
                    Login
                </button>

            </form>

        </div>
    );
};

export default AdminLogin;