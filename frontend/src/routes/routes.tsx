import { createBrowserRouter } from "react-router";
import { Home } from "../pages/Home.tsx";
import { Login } from "../pages/Login.tsx";
import { Register } from "../pages/Register.tsx";
import { Panier } from "../pages/Panier.tsx";
import { Profil } from "../pages/Profil.tsx";
import { homeLoader, panierAction, panierLoader, rootLoader } from "./loaders.ts";

export const router = createBrowserRouter([
  {
    id: "root",
    loader: rootLoader,
    // Recharge le panier à chaque navigation (connexion, déconnexion...)
    shouldRevalidate: () => true,
    hydrateFallbackElement: <p>Chargement…</p>,
    children: [
      { path: "/", element: <Home />, loader: homeLoader },
      { path: "/login", element: <Login /> },
      { path: "/register", element: <Register /> },
      { path: "/panier", element: <Panier />, loader: panierLoader, action: panierAction },
      { path: "/profil", element: <Profil /> },
      { path: "*", element: <h1>404 - Page not found</h1> },
    ],
  },
]);
