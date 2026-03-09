'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { ImpactStats } from '@/lib/types';
import { getMockImpactStats } from '@/lib/mock-data';

interface ImpactContextType {
  stats: ImpactStats | null;
  recentResolution: string | null;
  systemAlerts: string[];
  dailyNews: string[];
}

const ImpactContext = createContext<ImpactContextType>({ 
  stats: null, 
  recentResolution: null,
  systemAlerts: [],
  dailyNews: []
});

export const useImpact = () => useContext(ImpactContext);

export const ImpactProvider = ({ children }: { children: React.ReactNode }) => {
  const [stats, setStats] = useState<ImpactStats | null>(null);
  const [recentResolution, setRecentResolution] = useState<string | null>(null);
  const [systemAlerts] = useState<string[]>([
    "🛡️ Security: End-to-end RSA 256 encryption active.",
    "🏛️ Gov: New 'Citizen First' policy implemented in PWD.",
  ]);
  const [dailyNews] = useState<string[]>([
    "📰 PM Modi addresses 'Sabka Saath Sabka Vikas' Budget Webinar (March 9, 2026).",
    "🚇 Delhi launches ₹33,500 Cr infra push including Metro extensions.",
    "🤖 UNESCO & MeitY unveil India AI Readiness Assessment Report.",
    "🌍 UN Women CSW70 highlights global justice gap in New York.",
    "🏛️ Ahmedabad approves ₹2,500 Cr for urban renovation projects.",
    "🤝 Finland President Alexander Stubb completes state visit to India."
  ]);

  useEffect(() => {
    // Initial fetch
    setStats(getMockImpactStats());

    // In production, connect to real Socket.io server
    // const socket = io(process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3000');
    
    // Simulating real-time updates for the "Impact Ticker"
    const interval = setInterval(() => {
      setStats(prev => {
        if (!prev) return prev;
        const newResolved = prev.resolvedTotal + Math.floor(Math.random() * 2);
        const resolved24h = prev.resolvedLast24h + (Math.random() > 0.8 ? 1 : 0);
        
        if (newResolved > prev.resolvedTotal) {
          const areas = ['Mumbai West', 'Pune Central', 'Bangalore South', 'Delhi North'];
          const area = areas[Math.floor(Math.random() * areas.length)];
          setRecentResolution(`Resolved: New issue cleared in ${area}! 🎉`);
          setTimeout(() => setRecentResolution(null), 5000);
        }

        return {
          ...prev,
          resolvedTotal: newResolved,
          resolvedLast24h: resolved24h,
          pendingTotal: Math.max(0, prev.pendingTotal - (newResolved - prev.resolvedTotal))
        };
      });
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  return (
    <ImpactContext.Provider value={{ stats, recentResolution, systemAlerts, dailyNews }}>
      {children}
    </ImpactContext.Provider>
  );
};
