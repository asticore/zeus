// Queues messages. A worker outside this repo sends them.
export function notify(db, userId, type, data = {}) {
  db.notifications.push({ userId, type, data, at: db.now() });
}
