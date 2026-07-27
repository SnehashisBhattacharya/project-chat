export default function Sidebar({ users, onlineUsers, selectedUser, onSelectUser, currentUser, onLogout }) {
  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h2>💬 ChatApp</h2>
        <div className="current-user">
          <span className="user-avatar">{currentUser.username[0].toUpperCase()}</span>
          <span className="user-name">{currentUser.username}</span>
        </div>
      </div>

      <div className="sidebar-section-title">Contacts</div>

      <div className="user-list">
        {users.map((user) => {
          const isOnline = onlineUsers.includes(user._id);
          const isSelected = selectedUser?._id === user._id;

          return (
            <div
              key={user._id}
              className={`user-item ${isSelected ? 'selected' : ''}`}
              onClick={() => onSelectUser(user)}
            >
              <div className="user-item-avatar">
                {user.username[0].toUpperCase()}
                <span className={`status-dot ${isOnline ? 'online' : 'offline'}`}></span>
              </div>
              <div className="user-item-info">
                <span className="user-item-name">{user.username}</span>
                <span className="user-item-status">{isOnline ? 'Online' : 'Offline'}</span>
              </div>
            </div>
          );
        })}

        {users.length === 0 && (
          <div className="no-users">No other users yet</div>
        )}
      </div>

      <div className="sidebar-footer">
        <button className="btn-logout" onClick={onLogout}>
          ↩ Logout
        </button>
      </div>
    </div>
  );
}
