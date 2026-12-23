import type { ServerResponse } from "node:http";

const connections = new Map<string, Set<ServerResponse>>();

export function addConnection(userId: string, response: ServerResponse) {
  let userConnections = connections.get(userId);

  if (!userConnections) {
    userConnections = new Set();
    connections.set(userId, userConnections);
  }

  userConnections.add(response);
}

export function removeConnection(
  userId: string,
  response: ServerResponse,
) {
  const userConnections = connections.get(userId);

  if (!userConnections) {
    return;
  }

  userConnections.delete(response);

  if (userConnections.size === 0) {
    connections.delete(userId);
  }
}

export function sendToUser(userId: string, data: unknown) {
  const userConnections = connections.get(userId);

  if (!userConnections) {
    return 0;
  }

  const message = `event: notification\ndata: ${JSON.stringify(data)}\n\n`;

  let sent = 0;

  for (const response of userConnections) {
    if (response.destroyed || response.writableEnded) {
      removeConnection(userId, response);
      continue;
    }

    try {
      response.write(message);
      sent++;
    } catch {
      removeConnection(userId, response);
    }
  }

  return sent;
}
