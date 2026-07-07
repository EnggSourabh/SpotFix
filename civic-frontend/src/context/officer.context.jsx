/* eslint-disable react-refresh/only-export-components */

import { useState, createContext, useEffect } from "react";
import axios from "axios";

export const OfficerContext = createContext();

export const OfficerContextProvider = ({children}) => {
    const [officer, setofficer] = useState(null);
    const [officerLoading, setOfficerLoading] = useState(true);

    useEffect(() => {
        const token = JSON.parse(localStorage.getItem("token2"));
        if (!token) {
            setOfficerLoading(false);
            return;
        }
        axios.get(`${import.meta.env.VITE_API_URL}/officer/profile`, {
            withCredentials: true,
            headers: { Authorization: `Bearer ${token}` },
        })
        .then((res) => {
            if (res.data.success) setofficer(res.data.officer);
        })
        .catch(() => {
            localStorage.removeItem("token2");
        })
        .finally(() => setOfficerLoading(false));
    }, []);

    return (
        <OfficerContext.Provider value={{ officer, setofficer, officerLoading }}>
            {children}
        </OfficerContext.Provider>
    );
};