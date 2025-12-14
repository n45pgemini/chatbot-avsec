import { UserProfile } from "../types";

// Mock Data Store (Simulating Firebase RTDB for AVSEC App)
let currentUser: UserProfile = {
  id: "avsec_8821",
  name: "Officer Budi (Regu A)",
  status: "Siaga - Terminal Domestik",
  phoneNumber: "+62 812-3456-7890",
  balance: 2500000, // Tunjangan/Operasional
  avatar: "https://ui-avatars.com/api/?name=Officer+Budi&background=0D8ABC&color=fff",
};

// Observers for real-time updates
const observers: Set<(user: UserProfile) => void> = new Set();

const notifyObservers = () => {
  observers.forEach((cb) => cb({ ...currentUser }));
};

// --- API Methods (Replace these with real firebase/database calls) ---

export const db = {
  subscribeToUser: (callback: (user: UserProfile) => void) => {
    observers.add(callback);
    callback({ ...currentUser }); // Initial emit
    return () => observers.delete(callback);
  },

  getUser: async (userId: string): Promise<UserProfile> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    console.log(`[Firebase] Fetched officer data for ${userId}`);
    return { ...currentUser };
  },

  updateStatus: async (userId: string, newStatus: string): Promise<string> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    currentUser = { ...currentUser, status: newStatus };
    notifyObservers();
    console.log(`[Firebase] Updated duty status to: ${newStatus}`);
    return `Status operasional berhasil diubah menjadi: ${newStatus}`;
  },

  checkBalance: async (userId: string): Promise<string> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    console.log(`[Firebase] Checked allowance`);
    return `Saldo Tunjangan Operasional anda saat ini: IDR ${currentUser.balance.toLocaleString('id-ID')}`;
  },

  // New feature for "WX" (Weather) context
  getAirportWeather: async (location: string): Promise<string> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    console.log(`[Firebase] Fetching weather for ${location}`);
    
    // Simulating METAR data specifically for BWX/WADY context
    const loc = location.toUpperCase();
    if (loc.includes("BANYUWANGI") || loc.includes("BWX") || loc.includes("WADY")) {
      return `METAR WADY 120600Z 12008KT 9999 FEW020 31/25 Q1009 NOSIG\n(Banyuwangi: Angin 8 knot arah 120, Jarak pandang 10km+, Sedikit berawan 2000ft, Suhu 31°C)`;
    } else if (loc.includes("JAKARTA") || loc.includes("CGK") || loc.includes("WIII")) {
      return `METAR WIII 120600Z 28012KT 8000 -RA SCT018 CB 29/26 Q1008 TEMPO 4000 TSRA\n(Soekarno-Hatta: Hujan ringan, Angin 12 knot, Jarak pandang 8km, Ada awan CB)`;
    }
    
    return `Data cuaca untuk lokasi '${location}' tidak tersedia di database simulasi ini. Coba 'Banyuwangi'.`;
  }
};
