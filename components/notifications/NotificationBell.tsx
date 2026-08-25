"use client";

import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { useRouter } from "next/navigation";

export default function NotificationBell() {
  const router = useRouter();

  const [notificationCount, setNotificationCount] = useState(0);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [loading, setLoading] = useState(false);

  async function loadNotifications() {
    try {
      const user = JSON.parse(
        localStorage.getItem("user") || "{}"
      );

      if (!user.id) return;

      setLoading(true);

      const response = await fetch(
        `/api/notifications?userId=${user.id}`
      );

      const data = await response.json();

      if (!response.ok) {
        console.error("Failed to load notifications:", data);
        return;
      }

      const notificationList = Array.isArray(data) ? data : [];

      const unread = notificationList.filter(
        (item: any) => !item.isRead
      );

      setNotifications(notificationList);
      setNotificationCount(unread.length);
    } catch (error) {
      console.error("NOTIFICATION LOAD ERROR:", error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadNotifications();

    // Refresh notifications every 10 seconds
    const interval = setInterval(() => {
      loadNotifications();
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  async function markAsRead(notification: any) {
    try {
      await fetch("/api/notifications/read", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          notificationId: notification.id,
        }),
      });

      const updatedNotifications = notifications.map(
        (item) =>
          item.id === notification.id
            ? {
                ...item,
                isRead: true,
              }
            : item
      );

      setNotifications(updatedNotifications);

      const unread = updatedNotifications.filter(
        (item) => !item.isRead
      );

      setNotificationCount(unread.length);

      if (notification.link) {
  setShowNotifications(false);
  router.push(notification.link);
}
    } catch (error) {
      console.error(
        "MARK NOTIFICATION READ ERROR:",
        error
      );
    }
  }

  return (
    <div className="relative">
      {/* Bell Button */}

      <button
        type="button"
        onClick={() => {
          setShowNotifications(
            !showNotifications
          );

          if (!showNotifications) {
            loadNotifications();
          }
        }}
        className="relative flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-md transition hover:bg-emerald-50"
      >
        <Bell
          size={26}
          className="text-slate-700"
        />

        {notificationCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-6 min-w-6 items-center justify-center rounded-full bg-red-600 px-1 text-xs font-bold text-white">
            {notificationCount > 99
              ? "99+"
              : notificationCount}
          </span>
        )}
      </button>

      {/* Notification Dropdown */}

      {showNotifications && (
        <div className="absolute right-0 top-14 z-[100] w-96 overflow-hidden rounded-2xl border bg-white shadow-2xl">
          
          {/* Header */}

          <div className="flex items-center justify-between border-b p-4">
            <h2 className="text-lg font-bold text-gray-800">
              Notifications
            </h2>

            <button
              onClick={() =>
                setShowNotifications(false)
              }
              className="text-sm text-gray-500 hover:text-gray-800"
            >
              Close
            </button>
          </div>

          {/* Notifications */}

          <div className="max-h-96 overflow-y-auto">
            {loading ? (
              <div className="p-6 text-center text-gray-500">
                Loading notifications...
              </div>
            ) : notifications.length === 0 ? (
              <div className="p-6 text-center text-gray-500">
                No notifications yet.
              </div>
            ) : (
              notifications.map(
                (notification) => (
                  <div
                    key={notification.id}
                    onClick={() =>
                      markAsRead(notification)
                    }
                    className={`cursor-pointer border-b p-4 transition hover:bg-slate-50 ${
                      !notification.isRead
                        ? "bg-emerald-50"
                        : "bg-white"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      
                      {!notification.isRead && (
                        <div className="mt-2 h-2.5 w-2.5 flex-shrink-0 rounded-full bg-emerald-600" />
                      )}

                      <div
                        className={
                          notification.isRead
                            ? "ml-5"
                            : ""
                        }
                      >
                        <h3 className="font-semibold text-gray-800">
                          {notification.title}
                        </h3>

                        <p className="mt-1 text-sm leading-5 text-gray-600">
                          {notification.message}
                        </p>

                        <p className="mt-2 text-xs text-gray-400">
                          {notification.createdAt
                            ? new Date(
                                notification.createdAt
                              ).toLocaleString()
                            : ""}
                        </p>
                      </div>
                    </div>
                  </div>
                )
              )
            )}
          </div>
        </div>
      )}
    </div>
  );
}