'use client';

import { useEffect, useState } from 'react';
import { getPrimaryRestaurant } from '../../lib/mcp-client';

export default function DashboardRestaurantDebug() {
  const [status, setStatus] = useState('idle');

  useEffect(() => {
    let isCancelled = false;

    getPrimaryRestaurant()
      .then(({ restaurant, source }) => {
        if (isCancelled) return;
        console.log('[MCP] primary restaurant:', restaurant, `(source: ${source})`);
        setStatus('loaded');
      })
      .catch((error) => {
        if (isCancelled) return;
        console.error('[MCP] failed to load restaurant:', error);
        setStatus('error');
      });

    return () => {
      isCancelled = true;
    };
  }, []);

  if (status === 'loaded') {
    return <p style={{ fontSize: 12, color: '#475569', margin: '8px 0' }}>Debug: loaded restaurant info</p>;
  }

  if (status === 'error') {
    return <p style={{ fontSize: 12, color: '#b91c1c', margin: '8px 0' }}>Debug: failed to load restaurant</p>;
  }

  return null;
}
