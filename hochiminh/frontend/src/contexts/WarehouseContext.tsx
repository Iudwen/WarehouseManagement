import { createContext, useContext, type ReactNode } from 'react';

interface WarehouseContextType {
  selectedWarehouse: string;
  setSelectedWarehouse: (warehouse: string) => void;
  isWarehouseLocked: boolean;
}

const WarehouseContext = createContext<WarehouseContextType | undefined>(undefined);
const fixedWarehouse: WarehouseContextType = {
  selectedWarehouse: 'HCM01',
  setSelectedWarehouse: (warehouse) => {
    if (warehouse !== 'HCM01') {
      throw new Error('The Ho Chi Minh frontend only supports warehouse HCM01.');
    }
  },
  isWarehouseLocked: true,
};

export function WarehouseProvider({ children }: { children: ReactNode }) {
  return (
    <WarehouseContext.Provider value={fixedWarehouse}>
      {children}
    </WarehouseContext.Provider>
  );
}

export function useWarehouse() {
  const context = useContext(WarehouseContext);
  if (!context) {
    throw new Error('useWarehouse must be used within a WarehouseProvider');
  }
  return context;
}
