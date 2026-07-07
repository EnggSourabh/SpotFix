/* eslint-disable no-unused-vars */
import React, { useState } from 'react';
import axios from "axios";
import { motion, AnimatePresence } from 'framer-motion';
import { User, Phone, Mail, MapPin, Building, Lock, Loader2, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

// ─── Field component defined OUTSIDE OfficerForm so it never remounts on re-render ───
const Field = ({ label, icon: Icon, children, error }) => (
  <div className="space-y-1">
    <label className="block text-sm font-medium text-slate-200">{label}</label>
    <div className="relative">
      {Icon && (
        <Icon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
      )}
      {children}
    </div>
    {error && <p className="text-xs text-red-400">{error}</p>}
  </div>
);

const DEPARTMENTS = [
  { value: "waste_management",      label: "Waste Management" },
  { value: "public_works",          label: "Public Works" },
  { value: "road_transport",        label: "Road & Transport" },
  { value: "water_supply",          label: "Water Supply" },
  { value: "sewage_and_drainage",   label: "Sewage & Drainage" },
  { value: "electricity",           label: "Electricity" },
  { value: "environment",           label: "Environment" },
  { value: "health",                label: "Health" },
  { value: "housing_and_urban_dev", label: "Housing & Urban Development" },
  { value: "parks_and_recreation",  label: "Parks & Recreation" },
  { value: "animal_control",        label: "Animal Control" },
  { value: "fire_and_safety",       label: "Fire & Safety" },
  { value: "law_and_order",         label: "Law & Order" },
  { value: "municipal_tax",         label: "Municipal Tax" },
  { value: "other",                 label: "Other" },
];

export default function OfficerForm() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [department, setDepartment] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [latLng, setLatLng] = useState(null);
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [geolocating, setGeolocating] = useState(false);
  const [manualLat, setManualLat] = useState('');
  const [manualLng, setManualLng] = useState('');
  const [showManual, setShowManual] = useState(false);

  async function detectLocation() {
    if (!navigator.geolocation) {
      setShowManual(true);
      setMessage({ type: 'error', text: 'Geolocation not supported. Please enter coordinates manually.' });
      return;
    }
    setGeolocating(true);
    setMessage(null);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setLatLng({ lat, lng });
        setGeolocating(false);
        setAddress('Fetching address...');
        try {
          const res = await axios.get(
            `${import.meta.env.VITE_API_URL}/map/address?lat=${lat}&lng=${lng}`,
            { timeout: 15000 }
          );
          setAddress(res.data?.address || '');
        } catch {
          setAddress('');
        }
      },
      async (err) => {
        // Fallback to IP-based location if GPS fails
        try {
          setMessage({ type: 'info', text: 'Browser location failed, trying IP-based location...' });
          const ipRes = await axios.get('https://ipapi.co/json/');
          if (ipRes.data && ipRes.data.latitude && ipRes.data.longitude) {
            const lat = ipRes.data.latitude;
            const lng = ipRes.data.longitude;
            setLatLng({ lat, lng });
            setGeolocating(false);
            setAddress('Fetching address from IP...');
            
            const res = await axios.get(
              `${import.meta.env.VITE_API_URL}/map/address?lat=${lat}&lng=${lng}`,
              { timeout: 15000 }
            );
            setAddress(res.data?.address || `${ipRes.data.city}, ${ipRes.data.region}`);
            setMessage({ type: 'success', text: 'Location detected via IP successfully.' });
            return;
          }
        } catch (ipErr) {
          console.warn('IP fallback failed', ipErr);
        }

        setGeolocating(false);
        setShowManual(true);
        if (err.code === 1) {
          setMessage({ type: 'error', text: 'Location permission denied. Please allow access in browser settings, or enter coordinates manually below.' });
        } else if (err.code === 2) {
          setMessage({ type: 'error', text: 'Auto-detection failed (no GPS hardware on PC). Please enter your coordinates manually below.' });
        } else {
          setMessage({ type: 'error', text: 'Location timed out. Please enter coordinates manually below.' });
        }
      },
      { timeout: 8000, maximumAge: 60000 }
    );
  }

  function applyManualCoords() {
    const lat = parseFloat(manualLat);
    const lng = parseFloat(manualLng);
    if (isNaN(lat) || isNaN(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      setMessage({ type: 'error', text: 'Invalid coordinates. Latitude: -90 to 90, Longitude: -180 to 180.' });
      return;
    }
    setLatLng({ lat, lng });
    setMessage(null);
    setShowManual(false);
    setAddress('Fetching address...');
    axios.get(`${import.meta.env.VITE_API_URL}/map/address?lat=${lat}&lng=${lng}`, { timeout: 15000 })
      .then(res => setAddress(res.data?.address || ''))
      .catch(() => setAddress(''));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage(null);

    if (!name || !phone || !department || !email || !password || !city) {
      setMessage({ type: 'error', text: 'Please fill all required fields.' });
      return;
    }
    if (!latLng) {
      setMessage({ type: 'error', text: 'Please detect or manually enter your location coordinates.' });
      return;
    }

    setLoading(true);
    try {
      const form = new FormData();
      form.append('name', name);
      form.append('phone', phone);
      form.append('department', department);
      form.append('email', email);
      form.append('city', city);
      form.append('password', password);
      form.append('lat', latLng.lat);
      form.append('lon', latLng.lng);
      form.append('address', address || '');

      const res = await axios.post(`${import.meta.env.VITE_API_URL}/officer/create`, form, {
        withCredentials: true,
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setMessage({ type: 'success', text: `Officer created! You can now log in as ${email}.` });
      setName(''); setPhone(''); setDepartment(''); setEmail('');
      setCity(''); setPassword(''); setLatLng(null); setAddress('');
    } catch (err) {
      const serverMsg = err.response?.data?.message || err.response?.data?.error || 'Submission failed. Please try again.';
      setMessage({ type: 'error', text: serverMsg });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-slate-950 via-slate-900 to-violet-950 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="absolute inset-0 -z-10 overflow-hidden"
        aria-hidden
      >
        <motion.div
          className="absolute -top-24 -left-24 h-80 w-80 rounded-full bg-violet-400/10 blur-3xl"
          animate={{ y: [0, 12, 0], x: [0, 6, 0] }}
          transition={{ repeat: Infinity, duration: 8 }}
        />
        <motion.div
          className="absolute -bottom-24 -right-16 h-80 w-80 rounded-full bg-fuchsia-500/10 blur-3xl"
          animate={{ y: [0, -10, 0], x: [0, -8, 0] }}
          transition={{ repeat: Infinity, duration: 10 }}
        />
      </motion.div>

      <div className="relative w-full max-w-2xl">
        <motion.div
          initial={{ y: 30, opacity: 0, scale: 0.98 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 120, damping: 16 }}
          className="relative overflow-hidden rounded-[32px] border border-white/10 bg-white/10 p-8 shadow-[0_40px_120px_rgba(0,0,0,0.35)] backdrop-blur-3xl"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-white/10" />
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-6">
              <div className="h-12 w-12 rounded-3xl bg-gradient-to-br from-violet-500 to-fuchsia-500 grid place-items-center text-white shadow-lg shadow-fuchsia-500/20">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-semibold text-white">Create Officer Account</h1>
                <p className="text-sm text-slate-300">Register a new civic officer to the system.</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <Field label="Full Name" icon={User}>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-10 pr-3 h-12 rounded-3xl border border-white/10 bg-white/10 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-fuchsia-400"
                    placeholder="Sourabh Meena"
                  />
                </Field>

                <Field label="Email" icon={Mail}>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-3 h-12 rounded-3xl border border-white/10 bg-white/10 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-fuchsia-400"
                    placeholder="workforsourabhme@gmail.com"
                  />
                </Field>

                <Field label="Phone" icon={Phone}>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full pl-10 pr-3 h-12 rounded-3xl border border-white/10 bg-white/10 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-fuchsia-400"
                    placeholder="8319238099"
                  />
                </Field>

                <Field label="City" icon={MapPin}>
                  <input
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full pl-10 pr-3 h-12 rounded-3xl border border-white/10 bg-white/10 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-fuchsia-400"
                    placeholder="City of operation"
                  />
                </Field>
              </div>

              <Field label="Department" icon={Building}>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full pl-10 pr-3 h-12 rounded-3xl border border-white/10 bg-slate-800 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-fuchsia-400"
                >
                  <option value="" disabled>Select a department</option>
                  {DEPARTMENTS.map((d) => (
                    <option key={d.value} value={d.value}>{d.label}</option>
                  ))}
                </select>
              </Field>

              <Field label="Password" icon={Lock}>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-10 h-12 rounded-3xl border border-white/10 bg-white/10 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-fuchsia-400"
                    placeholder="Min 8 characters"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300 hover:text-white"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </Field>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={detectLocation}
                  disabled={geolocating}
                  className="flex-1 h-12 rounded-3xl bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-semibold disabled:opacity-60"
                >
                  {geolocating ? (
                    <span className="inline-flex items-center gap-2 justify-center">
                      <Loader2 className="h-4 w-4 animate-spin" /> Detecting...
                    </span>
                  ) : latLng ? '🔄 Re-detect' : '📍 Detect Location'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowManual(s => !s)}
                  className="h-12 px-4 rounded-3xl border border-white/10 text-white hover:bg-white/5 text-sm"
                >
                  Enter Manually
                </button>
                {latLng && (
                  <button
                    type="button"
                    onClick={() => { setLatLng(null); setAddress(''); setManualLat(''); setManualLng(''); }}
                    className="h-12 px-4 rounded-3xl border border-red-400/20 text-red-300 hover:bg-red-500/10 text-sm"
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* Manual coordinate input */}
              {showManual && !latLng && (
                <div className="rounded-3xl border border-amber-400/20 bg-amber-400/5 p-4 space-y-3">
                  <p className="text-xs text-amber-200 font-medium">📌 Enter Coordinates Manually</p>
                  <p className="text-xs text-slate-400">Find your lat/lng at <a href="https://maps.google.com" target="_blank" rel="noreferrer" className="underline text-cyan-400">maps.google.com</a> → right-click → "What's here?"</p>
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="number"
                      step="any"
                      value={manualLat}
                      onChange={e => setManualLat(e.target.value)}
                      placeholder="Latitude (e.g. 26.9124)"
                      className="h-10 px-3 rounded-2xl border border-white/10 bg-white/10 text-white placeholder:text-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                    />
                    <input
                      type="number"
                      step="any"
                      value={manualLng}
                      onChange={e => setManualLng(e.target.value)}
                      placeholder="Longitude (e.g. 75.7873)"
                      className="h-10 px-3 rounded-2xl border border-white/10 bg-white/10 text-white placeholder:text-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={applyManualCoords}
                    className="w-full h-10 rounded-2xl bg-amber-500/20 border border-amber-400/30 text-amber-200 text-sm font-medium hover:bg-amber-500/30"
                  >
                    Use These Coordinates
                  </button>
                </div>
              )}

              {latLng && (
                <div className="rounded-3xl bg-emerald-500/10 border border-emerald-400/20 p-4 text-sm text-emerald-200">
                  <div className="font-medium mb-1">📍 Location Detected</div>
                  <div className="text-slate-300 text-xs">{latLng.lat.toFixed(6)}, {latLng.lng.toFixed(6)}</div>
                  {address && <div className="mt-1 text-slate-300 text-xs">{address}</div>}
                </div>
              )}

              <motion.button
                whileTap={{ scale: 0.98 }}
                whileHover={{ y: -1 }}
                type="submit"
                disabled={loading}
                className="w-full h-12 rounded-3xl bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white font-semibold shadow-lg shadow-fuchsia-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <span className="inline-flex items-center gap-2 justify-center">
                    <Loader2 className="h-4 w-4 animate-spin" /> Creating officer...
                  </span>
                ) : 'Create Officer'}
              </motion.button>

              {message && (
                <AnimatePresence>
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className={`rounded-3xl px-4 py-3 text-sm border ${
                      message.type === 'error'
                        ? 'bg-red-500/10 text-red-200 border-red-400/20'
                        : 'bg-emerald-500/10 text-emerald-200 border-emerald-400/20'
                    }`}
                  >
                    <span className="font-medium">{message.type === 'error' ? 'Error' : 'Success'}:</span>{' '}
                    {message.text}
                  </motion.div>
                </AnimatePresence>
              )}

              <p className="text-xs text-slate-400 text-center">
                Already have an account?{' '}
                <Link to="/officerlogin" className="underline underline-offset-4 text-white hover:text-fuchsia-300">
                  Sign in
                </Link>
              </p>
            </form>
          </div>
        </motion.div>
      </div>
    </div>
  );
}