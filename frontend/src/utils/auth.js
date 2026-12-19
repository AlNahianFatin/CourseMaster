export const saveToken = (token) => localStorage.setItem("token", token);
export const getToken = () => localStorage.getItem("token");
export const clearToken = () => ["token", "user_token", "dev_bypass"].forEach((k) => localStorage.removeItem(k));
