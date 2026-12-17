const queryEl=document.querySelector('#query');
const tasksEl=document.querySelector('#tasks');
const countEl=document.querySelector('#taskCount');
const toastEl=document.querySelector('#toast');
let tasks=[];
function toast(message){toastEl.textContent=message;toastEl.classList.add('show');setTimeout(()=>toastEl.classList.remove('show'),2600)}
function render(){countEl.textContent=tasks.length;if(!tasks.length){tasksEl.innerHTML='<div class="empty-state"><div class="empty-icon">⌕</div><strong>Пока ничего не отслеживается</strong><p>Добавь первый запрос — он появится здесь.</p></div>';return}tasksEl.innerHTML='';tasks.forEach((task,index)=>{const card=document.createElement('article');card.className='task';const top=document.createElement('div');top.className='task-top';const title=document.createElement('div');title.className='task-title';title.textContent=task;const tag=document.createElement('span');tag.className='demo-tag';tag.textContent='ДЕМО';top.append(title,tag);const note=document.createElement('div');note.className='task-note';note.textContent='Запрос сохранён локально. Подключение к каталогу Uzum ещё не настроено.';const actions=document.createElement('div');actions.className='task-actions';const state=document.createElement('span');state.className='task-note';state.textContent='Ожидает подключения поиска';const remove=document.createElement('button');remove.textContent='Удалить';remove.addEventListener('click',()=>{tasks.splice(index,1);render()});actions.append(state,remove);card.append(top,note,actions);tasksEl.append(card)})}
document.querySelector('#searchBtn').addEventListener('click',()=>{const value=queryEl.value.trim();if(!value){toast('Сначала напиши, какой товар нужно найти.');queryEl.focus();return}tasks.unshift(value);queryEl.value='';render();toast('Запрос добавлен в список задач (демо-режим).')});
if('serviceWorker' in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}))}
render();
