'use client';

import { useCallback, useEffect, useState } from 'react';

export function useGuidedTour(tabKey: string, tenantId = 'demo') {
  const storageKey = `flowagenda_tour_seen_${tenantId}_${tabKey}`;
  const [isOpen, setIsOpen] = useState(false);
  const [dontShowAgain, setDontShowAgain] = useState(true);

  useEffect(() => {
    try {
      const seen = window.localStorage.getItem(storageKey);
      if (!seen) {
        setIsOpen(true);
      } else {
        setIsOpen(false);
      }
    } catch {
      // ignore storage errors
    }
  }, [storageKey]);

  const closeTour = useCallback(() => {
    setIsOpen(false);
    if (dontShowAgain) {
      try {
        window.localStorage.setItem(storageKey, '1');
      } catch {
        // ignore
      }
    }
  }, [dontShowAgain, storageKey]);

  const openTour = useCallback(() => {
    setIsOpen(true);
  }, []);

  const toggleTour = useCallback(() => {
    setIsOpen((prev) => {
      const next = !prev;
      if (!next && dontShowAgain) {
        try {
          window.localStorage.setItem(storageKey, '1');
        } catch {
          // ignore
        }
      }
      return next;
    });
  }, [dontShowAgain, storageKey]);

  return {
    isOpen,
    dontShowAgain,
    setDontShowAgain,
    closeTour,
    openTour,
    toggleTour,
  };
}
