import {readChat, storageKey, transition} from './chat.mjs'
let chat = readChat(localStorage)
let operator = true
const byId = (id) => document.getElementById(id)
function render() {
  byId('heading').textContent = operator ? 'Рабочее место оператора' : 'Диалог покупателя'
  byId('state').textContent = ({
    pending: 'Новый диалог · без оператора', active: 'В работе · Демо-оператор', closed: 'Диалог закрыт'
  })[chat.status]
  byId('messages').replaceChildren(...chat.messages.map(({role, text}) => {
    const row = document.createElement('li')
    row.textContent = (role === 'buyer' ? 'Покупатель: ' : 'Оператор: ') + text
    return row
  }))
  byId('operator').hidden = !operator
  byId('switch').textContent = operator ? 'Посмотреть как покупатель' : 'Вернуться в панель оператора'
  byId('assign').disabled = chat.status !== 'pending'
  byId('send').disabled = chat.status !== 'active'
  byId('message').disabled = chat.status !== 'active'
  byId('close').disabled = chat.status !== 'active' || !chat.messages.some(({role}) => role === 'operator')
}
function act(action) {
  const next = transition(chat, action)
  if (next === chat) return false
  chat = next
  try { localStorage.setItem(storageKey, JSON.stringify(chat)) } catch {}
  render()
  return true
}
byId('assign').addEventListener('click', () => act({type: 'assign'}))
byId('close').addEventListener('click', () => act({type: 'close'}))
byId('reset').addEventListener('click', () => {
  act({type: 'reset'})
  byId('message').value = ''
})
byId('switch').addEventListener('click', () => {
  operator = !operator
  render()
})
byId('reply').addEventListener('submit', (event) => {
  event.preventDefault()
  const input = byId('message')
  if (act({type: 'reply', text: input.value})) input.value = ''
})
render()
