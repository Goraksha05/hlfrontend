// src/Context/Subscription/SubscriptionContext.js
import React, { createContext, useContext, useState } from 'react';

const SubscriptionContext = createContext();

export const SubscriptionProvider = ({ children }) => {
  const [showSubscription, setShowSubscription] = useState(false);

  const openSubscription = () => setShowSubscription(true);
  const closeSubscription = () => setShowSubscription(false);

  return (
    <SubscriptionContext.Provider value={{ showSubscription, openSubscription, closeSubscription }}>
      {children}
    </SubscriptionContext.Provider>
  );
};

export const useSubscription = () => useContext(SubscriptionContext);
