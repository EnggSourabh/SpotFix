import { useContext, useEffect, useState } from 'react';
import { OfficerContext } from '../context/officer.context';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';

function Officerprotectroute({ children }) {
  const { setofficer } = useContext(OfficerContext);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const token = JSON.parse(localStorage.getItem("token2"));
    if (!token) {
      navigate("/officerlogin", { replace: true });
      return;
    }

    axios
      .get(`${import.meta.env.VITE_API_URL}/officer/profile`, {
        withCredentials: true,
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((response) => {
        if (response.data.success) {
          setofficer(response.data.officer);
          setLoading(false);
        } else {
          localStorage.removeItem("token2");
          navigate("/officerlogin", { replace: true });
        }
      })
      .catch(() => {
        localStorage.removeItem("token2");
        navigate("/officerlogin", { replace: true });
      });
  }, [navigate, setofficer]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <Loader2 className="h-8 w-8 animate-spin text-violet-400" />
      </div>
    );
  }

  return <>{children}</>;
}

export default Officerprotectroute;
