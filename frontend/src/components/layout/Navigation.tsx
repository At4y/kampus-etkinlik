import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const commonMenu = [
  { to: "/", label: "Ana Sayfa" },
  { to: "/events", label: "Etkinlikler" },
];

function Navigation() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  // Menü giriş durumuna göre değişir
  const menu = user
    ? [...commonMenu, { to: "/admin", label: "Yönetim" }]
    : [
        ...commonMenu,
        { to: "/login", label: "Giriş" },
        { to: "/register", label: "Kayıt" },
      ];

  return (
    <nav>
      {menu.map((item) => (
        <NavLink key={item.to} to={item.to} end={item.to === "/"}>
          {item.label}
        </NavLink>
      ))}
      {user && (
        <>
          <span className="kullanici-adi">{user.name}</span>
          <button type="button" onClick={handleLogout}>
            Çıkış
          </button>
        </>
      )}
    </nav>
  );
}
export default Navigation;