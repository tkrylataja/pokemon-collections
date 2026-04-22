import { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';

export function useDeviceId(): string {
  const [deviceId] = useState<string>(() => {
    const stored = localStorage.getItem('deviceId');
    if (stored) return stored;
    const id = uuidv4();
    localStorage.setItem('deviceId', id);
    return id;
  });
  return deviceId;
}
