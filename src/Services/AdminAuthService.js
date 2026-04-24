const API = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

const AdminAuthService = {

    loginAdmin: async ({ identifier, password }) => {

        const res = await fetch(`${API}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ identifier, password })
        });

        const data = await res.json();

        if (!data.success || !data.user?.isAdmin) {
            return { success: false, error: "Admin access denied" };
        }

        localStorage.setItem("pv_token", data.authtoken);
        localStorage.setItem("User", JSON.stringify(data.user));

        return data;
    },

    registerAdmin: async (form) => {

        const token = localStorage.getItem("pv_token") || localStorage.getItem("token");

        const res = await fetch(`${API}/admin/register`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "auth-token": token
            },
            body: JSON.stringify(form)
        });

        return res.json();
    },

    logout: () => {
        localStorage.removeItem("pv_token");
        localStorage.removeItem("token");
        localStorage.removeItem("User");
    }
};

export default AdminAuthService;