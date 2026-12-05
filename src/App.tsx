import Home from "./pages/Home";
import MenuPreview from "./pages/MenuPreview";
import "./index.css";

export default function App() {
  const isMenuPreview =
    typeof window !== "undefined" &&
    (window.location.search.includes("preview=menu") ||
      window.location.hash === "#menu-preview");

  return isMenuPreview ? <MenuPreview /> : <Home />;
}
