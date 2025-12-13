// Type definitions for Google Analytics
export {};

declare global {
  interface Window {
    NEXT_PUBLIC_GA_MEASUREMENT_IDgtag: (
      command: 'config' | 'event' | 'js' | 'set',
      targetId: string | Date,
      config?: Record<string, any>
    ) => void;
    dataLayer: any[];
  }
}
