import { createContext, useContext, useState, useCallback } from 'react';

const CheckoutContext = createContext(null);

export function CheckoutProvider({ children }) {
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [currentPayTab, setCurrentPayTab] = useState('credit');
  const [secondCardActive, setSecondCardActive] = useState(false);
  const [checkoutAddresses, setCheckoutAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [checkoutNewAddressMode, setCheckoutNewAddressMode] = useState(false);

  const resetCheckout = useCallback(() => {
    setAppliedCoupon(null);
    setCurrentPayTab('credit');
    setSecondCardActive(false);
    setCheckoutNewAddressMode(false);
  }, []);

  return (
    <CheckoutContext.Provider value={{
      appliedCoupon, setAppliedCoupon,
      currentPayTab, setCurrentPayTab,
      secondCardActive, setSecondCardActive,
      checkoutAddresses, setCheckoutAddresses,
      selectedAddressId, setSelectedAddressId,
      checkoutNewAddressMode, setCheckoutNewAddressMode,
      resetCheckout,
    }}>
      {children}
    </CheckoutContext.Provider>
  );
}

export const useCheckout = () => useContext(CheckoutContext);
