type InboxMessage = { id: string; createdAt: string };
type InboxConversation<M extends InboxMessage> = { id: string; lastMessageAt?: string | null; messages: M[] };

function mergeMessages<M extends InboxMessage>(current: M[], incoming: M[]) {
  const byId = new Map(current.map((message) => [message.id, message]));
  for (const message of incoming) byId.set(message.id, message);
  return [...byId.values()].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

/**
 * Adds freshly loaded conversations to the ones on screen. The list only carries the latest
 * messages, so history that was already loaded is kept.
 */
export function mergeConversations<M extends InboxMessage, C extends InboxConversation<M>>(current: C[], incoming: C[]): C[] {
  const incomingById = new Map(incoming.map((conversation) => [conversation.id, conversation]));
  const merged = current.map((conversation) => {
    const update = incomingById.get(conversation.id);
    if (!update) return conversation;
    incomingById.delete(conversation.id);
    return { ...conversation, ...update, messages: mergeMessages(conversation.messages, update.messages) };
  });
  return [...merged, ...incomingById.values()];
}

/** Where the next page of older conversations starts. */
export function oldestActivity(conversations: Array<{ lastMessageAt?: string | null }>) {
  return conversations
    .map((conversation) => conversation.lastMessageAt)
    .filter((value): value is string => Boolean(value))
    .sort()[0];
}
