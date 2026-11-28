import conversationbubble from "../assets/conversationbubble.png";

export default function Navbar() {
  return (
    <nav className="navbar">
      <aside className="nav-links">
        <a href="/conversations">
          <img
            src={conversationbubble}
            alt="conversation"
            className="navbar-icon"
            />
          </a>
      </aside>
    </nav>
  );
}