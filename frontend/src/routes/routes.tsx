import { createBrowserRouter } from "react-router";
import { Home } from "../pages/Home.tsx";
import { Login } from "../pages/Login.tsx";
import { Register } from "../pages/Register.tsx";
import { Panier } from "../pages/Panier.tsx";
import { Profil } from "../pages/Profil.tsx";
import { MentionsLegales } from "../pages/MentionsLegales.tsx";

export const router = createBrowserRouter([
    {
    path: "/",
    element: <Home />,
  },
  {
    path : "/login",
    element : <Login />,
  },
  {
    path : "/register",
    element : <Register />,
  }, 
  {
    path : "/panier",
    element : <Panier />,
  }, 
  {
    path : "/profil",
    element : <Profil/>,
  },
  {
    path : "/mentions-legales",
    element : <MentionsLegales />,
}
  , 
  { path: "*", element: <h1>404 - Page not found</h1> },
]);

