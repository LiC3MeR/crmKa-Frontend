import { MousePointer2 } from 'lucide-react'
import { useCollabStore } from '../hooks/useCollaboration'

export default function UserCursors() {
  const { users, currentUserId } = useCollabStore()
  
  // Toolbar height offset
  const TOOLBAR_HEIGHT = 64

  const otherUsers = users.filter(user => user.id !== currentUserId)
  const visibleUsers = otherUsers.filter(user => user.cursor.x > 0 || user.cursor.y > 0)
  
  // Log only when there are visible users and occasionally
  if (visibleUsers.length > 0 && Math.random() < 0.05) {
    console.log('Rendering cursors for users:', visibleUsers.map(u => ({
      name: u.name,
      cursor: u.cursor
    })))
  }

  return (
    <div className="fixed inset-0 pointer-events-none z-50">
      {otherUsers
        .filter(user => user.cursor.x > 0 || user.cursor.y > 0) // Don't show cursors at 0,0 (not moved yet)
        .map((user) => (
          <div
            key={user.id}
            className="absolute transition-all duration-100 ease-out"
            style={{
              left: `${user.cursor.x}px`,
              top: `${user.cursor.y + TOOLBAR_HEIGHT}px`, // Add toolbar offset
              transform: 'translate(-2px, -2px)',
              willChange: 'transform'
            }}
          >
            <MousePointer2 
              className="w-6 h-6 drop-shadow-lg" 
              style={{ color: user.color }}
              fill={user.color}
            />
            <div 
              className="mt-1 px-2 py-1 rounded text-xs font-medium text-white whitespace-nowrap shadow-lg"
              style={{ backgroundColor: user.color }}
            >
              {user.name}
            </div>
          </div>
        ))}
    </div>
  )
}

