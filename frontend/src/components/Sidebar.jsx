export default function Sidebar ({ open }) {
    return (
        <aside className={open ? "sidebar open" : "sidebar closed"}>
            <div className="sidebar-header">
                <p className="recent-text">Recent</p>
                <a href="/history" className="view-all">
                    View all
                </a>
            </div>
        </aside>
    );
}


