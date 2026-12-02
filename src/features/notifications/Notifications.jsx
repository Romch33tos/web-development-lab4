import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  selectNotifications,
  notifyRemoved,
} from './uiSlice.js';
import { undo, retryCommand } from '../history/commands.js';
import './notifications.css';

const AUTO_HIDE_MS = 5000;

function NotificationItem({ notification }) {
  const dispatch = useDispatch();
  const ref = useRef(null);
  const [hovered, setHovered] = useState(false);
  const [focusedInside, setFocusedInside] = useState(false);

  useEffect(() => {
    if (notification.sticky) return undefined;
    if (hovered || focusedInside) return undefined;

    const timer = setTimeout(() => {
      dispatch(notifyRemoved(notification.id));
    }, AUTO_HIDE_MS);

    return () => clearTimeout(timer);
  }, [dispatch, notification.id, notification.sticky, hovered, focusedInside]);

  const onActionClick = () => {
    if (notification.action?.type === 'retry/addTask') {
      dispatch(retryCommand('addTask', notification.action.payload));
    } else if (notification.action?.type === 'undo') {
      dispatch(undo());
    }
    dispatch(notifyRemoved(notification.id));
  };

  return (
    <li
      ref={ref}
      className={`notification notification--${notification.kind}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocusedInside(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setFocusedInside(false);
        }
      }}
    >
      <span className="notification__message">{notification.message}</span>
      <div className="notification__actions">
        {notification.action && (
          <button
            type="button"
            className="notification__action"
            onClick={onActionClick}
          >
            {notification.action.label}
          </button>
        )}
        <button
          type="button"
          className="notification__close"
          aria-label="Закрыть уведомление"
          onClick={() => dispatch(notifyRemoved(notification.id))}
        >
          ×
        </button>
      </div>
    </li>
  );
}

export function Notifications() {
  const items = useSelector(selectNotifications);

  return (
    <div className="notifications" role="status" aria-live="polite" aria-atomic="false">
      {items.length > 0 && (
        <ul className="notifications__list">
          {items.map((n) => (
            <NotificationItem key={n.id} notification={n} />
          ))}
        </ul>
      )}
    </div>
  );
}
