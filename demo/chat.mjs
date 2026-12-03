const initial = {
  status: 'pending',
  operator: null,
  messages: [{role: 'buyer', text: 'Подскажите, есть ли серые кеды 39-го размера?'}],
}
export const storageKey = 'obuffka-portfolio-demo-chat-v1'
export function initialChat() {
  return structuredClone(initial)
}
export function readChat(storage) {
  try {
    const saved = JSON.parse(storage.getItem(storageKey))
    if (['pending', 'active', 'closed'].includes(saved?.status) &&
        (saved.operator === null || saved.operator === 'Демо-оператор') &&
        Array.isArray(saved.messages) && saved.messages.length <= 31 &&
        saved.messages.every((message) =>
          ['buyer', 'operator'].includes(message.role) && typeof message.text === 'string' &&
          message.text.length <= 300)) return saved
  } catch {
    // Invalid local state can be discarded; seed data is synthetic.
  }
  return initialChat()
}
export function transition(chat, action) {
  if (action.type === 'reset') return initialChat()
  if (action.type === 'assign' && chat.status === 'pending') {
    return {...chat, status: 'active', operator: 'Демо-оператор'}
  }
  if (action.type === 'reply' && chat.status === 'active' && chat.operator &&
      chat.messages.length < 31 && typeof action.text === 'string') {
    const text = action.text.trim()
    if (text && text.length <= 300) {
      return {...chat, messages: [...chat.messages, {role: 'operator', text}]}
    }
  }
  if (action.type === 'close' && chat.status === 'active' && chat.operator &&
      chat.messages.some((message) => message.role === 'operator')) {
    return {...chat, status: 'closed'}
  }
  return chat
}
