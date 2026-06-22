import { CheckCheck, X } from 'lucide-react';

const NotificationPanel = ({ notifications, onMarkRead, onMarkAllRead, onClose }) => {
  const typeColors = {
    reminder: 'bg-yellow-50 border-yellow-200',
    confirmation: 'bg-green-50 border-green-200',
    cancellation: 'bg-red-50 border-red-200',
    info: 'bg-blue-50 border-blue-200'
  };

  const typeIcons = {
    reminder: '⏰',
    confirmation: '✅',
    cancellation: '❌',
    info: 'ℹ️'
  };

  const timeAgo = (date) => {
    const diff = Date.now() - new Date(date).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  };

  return (
    <div className="absolute right-0 top-12 w-80 sm:w-96 bg-white rounded-xl shadow-lg border z-50 max-h-[70vh] flex flex-col">
      <div className="flex items-center justify-between p-4 border-b">
        <h3 className="font-semibold text-gray-800">Notifications</h3>
        <div className="flex items-center gap-2">
          <button
            onClick={onMarkAllRead}
            className="text-xs text-primary hover:text-secondary flex items-center gap-1"
          >
            <CheckCheck size={14} />
            Mark all read
          </button>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={16} />
          </button>
        </div>
      </div>

      <div className="overflow-y-auto flex-1">
        {notifications.length === 0 ? (
          <p className="text-center text-gray-400 py-8 text-sm">No notifications</p>
        ) : (
          notifications.map(n => (
            <div
              key={n._id}
              onClick={() => !n.isRead && onMarkRead(n._id)}
              className={`p-3 border-b cursor-pointer hover:bg-gray-50 transition-all border-l-4 ${
                n.isRead ? 'border-l-gray-200 bg-white' : `${typeColors[n.type]} font-medium`
              }`}
            >
              <div className="flex items-start gap-2">
                <span className="text-sm">{typeIcons[n.type]}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-700 leading-snug">{n.message}</p>
                  <p className="text-xs text-gray-400 mt-1">{timeAgo(n.createdAt)}</p>
                </div>
                {!n.isRead && (
                  <span className="w-2 h-2 bg-primary rounded-full flex-shrink-0 mt-1.5"></span>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default NotificationPanel;
