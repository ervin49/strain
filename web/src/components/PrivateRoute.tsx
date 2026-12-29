import { useUser } from "./UserProvider.tsx";
import { Navigate } from "react-router-dom";
import type {JSX} from "react";

const PrivateRoute = ({children} : {children: JSX.Element}) => {
    const { user, loading } = useUser();

    if (loading) {
        return (
            <div className="min-vh-100 d-flex justify-content-center align-items-center bg-black">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/login" replace/>
    }

    return children;
}

export default PrivateRoute;
