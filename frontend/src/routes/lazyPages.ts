import { lazy } from "react";

export const AdminOverview = lazy(() => import("../pages/admin/AdminOverview.tsx").then((m) => ({ default: m.AdminOverview })));
export const AdminUsers = lazy(() => import("../pages/admin/AdminUsers.tsx").then((m) => ({ default: m.AdminUsers })));
export const AdminProducts = lazy(() => import("../pages/admin/AdminProducts.tsx").then((m) => ({ default: m.AdminProducts })));
export const AdminOrders = lazy(() => import("../pages/admin/AdminOrders.tsx").then((m) => ({ default: m.AdminOrders })));
export const AdminDiscounts = lazy(() => import("../pages/admin/AdminDiscounts.tsx").then((m) => ({ default: m.AdminDiscounts })));
export const AdminTelegraphe = lazy(() => import("../pages/admin/AdminTelegraphe.tsx").then((m) => ({ default: m.AdminTelegraphe })));
export const AdminEvents = lazy(() => import("../pages/admin/AdminEvents.tsx").then((m) => ({ default: m.AdminEvents })));
export const AdminReception = lazy(() => import("../pages/admin/AdminReception.tsx").then((m) => ({ default: m.AdminReception })));
export const Votes = lazy(() => import("../pages/Votes.tsx").then((m) => ({ default: m.Votes })));
export const AdminVotes = lazy(() => import("../pages/admin/AdminVotes.tsx").then((m) => ({ default: m.AdminVotes })));