import { useSyncExternalStore } from "react";
import type { Notifications } from "../notifications/notifications";

type ZoneNotificationsProps = Readonly<{ notifications: Notifications }>;

export const ZoneNotifications = ({ notifications }: ZoneNotificationsProps) => {
  const visibles = useSyncExternalStore(
    (abonne) => notifications.observer(abonne),
    () => notifications.lire(),
  );
  return (
    <div className="notifications" role="status" aria-live="polite">
      {visibles.map((notification) => (
        <p key={notification.id} className="notification texte-bouton">
          {notification.message}
        </p>
      ))}
    </div>
  );
};
