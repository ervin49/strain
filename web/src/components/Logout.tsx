import {useAuth} from "../AuthContext.tsx";
import {useNavigate} from "react-router-dom";
import {useEffect} from "react";
import {api} from "../constants/axios.tsx";
import {useUser} from "./UserProvider.tsx";

export const Logout = () => {
    const {logout}  = useAuth();
    const {setUser} = useUser();
    const navigate = useNavigate();

    useEffect(() => {
        const performLogout = async () => {
            try {
                await api.post("/logout");
            }catch (err){
                console.error(err)
            }finally {
                logout();
                setUser(null);
                navigate("/login", { replace: true })
            }
        }

        performLogout();
    }, [logout,navigate]);

    return null;
}