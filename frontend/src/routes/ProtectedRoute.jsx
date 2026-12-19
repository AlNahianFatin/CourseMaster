import { Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { getToken, clearToken } from "../utils/auth";
import { getMe } from "../services/auth.api";

export default function ProtectedRoute({ children }) {
  const [isValid, setIsValid] = useState(null);
  const token = getToken();

  useEffect(() => {
    if (!token) {
      setIsValid(false);
      return;
    }

    // Verify token is valid
    getMe()
      .then(() => setIsValid(true))
      .catch((err) => {
        // reject invalid/banned sessions; keep the user in on a temporary network error
        const status = err.response?.status;
        if (status === 401 || status === 403) {
          clearToken();
          setIsValid(false);
        } else {
          setIsValid(true);
        }
      });
  }, [token]);

  if (isValid === null) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    );
  }

  if (!isValid) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
