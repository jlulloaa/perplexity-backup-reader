window.PBR = window.PBR || {};

// Flattens each conversation's query/answer entries into an interleaved
// user/assistant message list the rest of the app renders directly.
PBR.normalizeData = function normalizeData(conversations) {
  return conversations.map(conv => {
    const messages = conv.entries?.flatMap(entry => [
      { role: 'user', text: entry.query || '(Empty prompt)' },
      { role: 'assistant', text: entry.answer || '(No response generated)' }
    ]) || [];

    return {
      id: conv.context_uuid || Math.random().toString(36).slice(2),
      title: conv.context_title || 'Untitled Conversation',
      date: conv.created_at ? new Date(conv.created_at).toLocaleString() : '',
      rawCreatedAt: conv.created_at,
      messages,
      msgCount: messages.length
    };
  });
};
