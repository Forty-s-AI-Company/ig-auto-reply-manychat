"use client";

import { createContext, useContext, type ReactNode } from "react";

const AdminViewContext = createContext(false);

export function AdminViewProvider({ value, children }: { value: boolean; children: ReactNode }) {
  return <AdminViewContext.Provider value={value}>{children}</AdminViewContext.Provider>;
}

/** True when the signed-in platform admin is using the Admin account view. */
export function useAdminView() {
  return useContext(AdminViewContext);
}
