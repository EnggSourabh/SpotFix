import axios from 'axios';

async function fastReverseGeocode(lat, lng) {
  // Using BigDataCloud's free Client-side Reverse Geocoding API.
  // It is fast, highly available, and requires ZERO API keys or credentials.
  // Perfect for hackathons and immediate prototyping.
  const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=en`;
  
  try {
    const resp = await axios.get(url, { timeout: 8000 });
    const data = resp.data;

    if (data) {
      // Build a readable address string from the parts
      const parts = [
        data.locality,
        data.city,
        data.principalSubdivision, // State
        data.countryName
      ].filter(Boolean); // removes empty or undefined values
      
      // Deduplicate parts (e.g. if locality and city are both "Jaipur")
      const uniqueParts = [...new Set(parts)];
      const address = uniqueParts.join(', ');
      
      const city = data.city || data.locality || '';

      return [address, city];
    }
  } catch (error) {
    console.error('Error calling location API:', error.message);
  }
  return null;
}

export async function reverseGeocode(lat, lng) {
  try {
    const result = await fastReverseGeocode(lat, lng);
    if (result) return result;
  } catch (err) {
    console.warn('ReverseGeocode failed:', err.message);
  }

  // Absolute fallback if everything fails
  return `Lat:${lat}, Lng:${lng}`;
}

export default { reverseGeocode };
