/* eslint-disable react-refresh/only-export-components */

import { useState, createContext, useEffect } from "react";
import axios from "axios";

export const UserContext = createContext();

export const UserContextProvider = ({children}) => {
    const [user, setUser] = useState(null);
    const [userLoading, setUserLoading] = useState(true);

    useEffect(() => {
        const token = JSON.parse(localStorage.getItem("token"));
        if (!token) {
            setUserLoading(false);
            return;
        }
        axios.get(`${import.meta.env.VITE_API_URL}/user/profile`, {
            withCredentials: true,
            headers: { Authorization: `Bearer ${token}` },
        })
        .then((res) => {
            if (res.data.success) setUser(res.data.user);
        })
        .catch(() => {
            localStorage.removeItem("token");
        })
        .finally(() => setUserLoading(false));
    }, []);

    return (
        <UserContext.Provider value={{ user, setUser, userLoading }}>
            {children}
        </UserContext.Provider>
    );
};
