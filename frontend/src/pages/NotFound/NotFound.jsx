import { Link } from "react-router-dom";

export default function NotFound() {
    return (
        <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3 text-center">
            <h1 className="text-5xl font-black text-primary">404</h1>
            <p className="text-base-content/70">The page you are looking for does not exist.</p>
            <Link to="/" className="btn btn-primary">Back to Home</Link>
        </div>
    );
}
