import { Suspense } from "react";
import { AdminAuthProvider } from "../contexts/AdminAuthProvider";
import { AdminContentProvider } from "../contexts/AdminContentProvider";
import { AdminRoutes } from "../router";
import { useAdminInstallMeta } from "./useAdminInstallMeta";

export default function AdminApp() {
  useAdminInstallMeta();

  return (
    <AdminAuthProvider>
      <AdminContentProvider>
        <Suspense fallback={null}>
          <AdminRoutes />
        </Suspense>
      </AdminContentProvider>
    </AdminAuthProvider>
  );
}
