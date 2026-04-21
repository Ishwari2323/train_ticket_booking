import { createContext, useContext, useState } from 'react';

const BookingContext = createContext(null);

export function BookingProvider({ children }) {
  const [user, setUser] = useState(null);
  const [searchParams, setSearchParams] = useState({
    from: '',
    to: '',
    date: new Date().toISOString().split('T')[0],
    travelClass: 'ALL',
    quota: 'GENERAL',
  });
  const [selectedTrain, setSelectedTrain] = useState(null);
  const [seatSelection, setSeatSelection] = useState({
    classType: null,
    passengers: 1,
    berthPreference: 'NO PREFERENCE',
  });
  const [booking, setBooking] = useState(null);

  const login = (username) => setUser({ username, name: username });
  const logout = () => {
    setUser(null);
    setSearchParams({ from: '', to: '', date: new Date().toISOString().split('T')[0], travelClass: 'ALL', quota: 'GENERAL' });
    setSelectedTrain(null);
    setSeatSelection({ classType: null, passengers: 1, berthPreference: 'NO PREFERENCE' });
    setBooking(null);
  };

  return (
    <BookingContext.Provider value={{
      user, login, logout,
      searchParams, setSearchParams,
      selectedTrain, setSelectedTrain,
      seatSelection, setSeatSelection,
      booking, setBooking,
    }}>
      {children}
    </BookingContext.Provider>
  );
}

export function useBooking() {
  const ctx = useContext(BookingContext);
  if (!ctx) throw new Error('useBooking must be used within BookingProvider');
  return ctx;
}