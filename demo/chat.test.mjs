import assert from 'node:assert/strict'
import {test} from 'node:test'
import {initialChat, readChat, storageKey, transition} from './chat.mjs'

test('assign, reply, reopen and close the synthetic conversation', () => {
  let chat = initialChat()
  assert.equal(transition(chat, {type: 'reply', text:'Без назначения'}), chat)
  chat = transition(chat, {type:'assign'})
  assert.equal(chat.status, 'active')
  assert.equal(transition(chat, {type:'close'}), chat)
  assert.equal(transition(chat, {type:'reply', text:'  '}), chat)
  chat = transition(chat, {type:'reply', text:'  Размер есть в наличии.  '})
  assert.equal(chat.messages.length, 2)
  assert.equal(chat.messages[1].text, 'Размер есть в наличии.')
  const saved = JSON.stringify(chat)
  chat = readChat({getItem: (key) => key === storageKey ? saved : null})
  assert.equal(chat.messages[1].role, 'operator')
  chat = transition(chat, {type:'close'})
  assert.equal(chat.status, 'closed')
  assert.equal(transition(chat, {type:'reply', text:'После закрытия'}), chat)
  assert.deepEqual(transition(chat, {type:'reset'}), initialChat())
})
test('invalid saved state does not bypass the synthetic fixture', () => {
  assert.deepEqual(readChat({getItem: () => 'not JSON'}), initialChat())
  assert.deepEqual(readChat({getItem: () => '{"status":"invented"}'}), initialChat())
})
