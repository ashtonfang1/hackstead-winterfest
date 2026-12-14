import { createContext, useContext } from 'react';

export type Unit = 'c' | 'f';

export interface Settings {
  unit: Unit;
  tz: string;
  setUnit: (unit: Unit) => void;
}

export const SettingsContext = createContext<Settings>({
  unit: 'c',
  tz: typeof Intl !== 'undefined' ? Intl.DateTimeFormat().resolvedOptions().timeZone : 'UTC',
  setUnit: () => {},
});

export const useSettings = () => useContext(SettingsContext);
