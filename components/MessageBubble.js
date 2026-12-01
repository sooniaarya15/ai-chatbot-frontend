export default function MessageBubble({ message, botName, onRate }) {
  const isUser = message.role === 'user';

  const rate = (value) => {
    if (!onRate || !message._id) return;
    if (message.rating === value) return onRate(message._id, 0, '');
    const feedback = value === -1 ? window.prompt('What went wrong? (optional)') || '' : '';
    onRate(message._id, value, feedback);
  };

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className="max-w-[85%] sm:max-w-[70%]">
        <div className={`mb-1 text-xs text-gray-500 ${isUser ? 'text-right' : ''}`}>
          {isUser ? 'You' : botName || 'Assistant'}
        </div>
        <div
          className={`whitespace-pre-wrap rounded-2xl px-4 py-2 text-sm leading-relaxed ${
            isUser
              ? 'rounded-br-sm bg-blue-600 text-white'
              : 'rounded-bl-sm bg-gray-200 text-gray-900 dark:bg-gray-700 dark:text-gray-100'
          }`}
        >
          {message.content}
        </div>
        {!isUser && onRate && message._id && (
          <div className="mt-1 flex gap-2 text-sm">
            <button
              onClick={() => rate(1)}
              className={message.rating === 1 ? '' : 'opacity-40 hover:opacity-100'}
              title="Good response"
            >
              👍
            </button>
            <button
              onClick={() => rate(-1)}
              className={message.rating === -1 ? '' : 'opacity-40 hover:opacity-100'}
              title="Bad response"
            >
              👎
            </button>
          </div>
        )}
      </div>
    </div>
  );
}