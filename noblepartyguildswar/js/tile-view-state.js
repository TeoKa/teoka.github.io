/** Preferenze della sola interfaccia: nessuna modifica a snapshot o punteggi. */
const memory=new Map();
export function savedChoice(key,allowed,fallback){
  let value=memory.get(key);
  try{value=sessionStorage.getItem('npgw-view:'+key)||value;}catch{}
  return allowed.includes(value)?value:fallback;
}
export function rememberChoice(key,value){
  memory.set(key,value);
  try{sessionStorage.setItem('npgw-view:'+key,value);}catch{}
}
export function choiceButtons(choices,value,onChange,label){
  const controls=document.createElement('div');controls.className='npgw-view-tabs';
  controls.setAttribute('role','group');controls.setAttribute('aria-label',label);
  for(const [key,text] of choices){
    const button=document.createElement('button');button.type='button';
    button.className='npgw-view-button';button.textContent=text;button.dataset.choice=key;
    button.setAttribute('aria-pressed',String(key===value));
    button.addEventListener('click',()=>{if(key!==value)onChange(key);});controls.append(button);
  }
  return controls;
}
