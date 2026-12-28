import {useRef,useState,type FormEvent} from 'react';
import {api} from './api';
export function DeleteAccount({onDeleted}:{onDeleted:()=>void}){
 const [open,setOpen]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('');const lock=useRef(false),trigger=useRef<HTMLButtonElement>(null);
 async function remove(event:FormEvent<HTMLFormElement>){
  event.preventDefault();if(lock.current)return;
  const form=event.currentTarget,data=new FormData(form);if(data.get('confirm')!=='yes')return;
  const password=String(data.get('password')||'');if(password.length<12)return;
  lock.current=true;setBusy(true);setError('');form.reset();
  try{const result=await api('/api/auth/delete-user',{password,confirm:true});if(result.success!==true)throw Error('Não foi possível confirmar a exclusão.');onDeleted();}
  catch(e){setError(e instanceof Error?e.message:'Não foi possível excluir a conta.');}
  finally{lock.current=false;setBusy(false);}
 }
 return <section className="delete-account" aria-label="Exclusão da conta">
  <button ref={trigger} type="button" className="text-link" aria-expanded={open} aria-controls="delete-account-confirm" onClick={()=>setOpen(true)} disabled={busy}>Excluir conta</button>
  {open&&<div id="delete-account-confirm"><h3>Confirmar exclusão da conta</h3><p>Esta ação é permanente. A conta, suas sessões e as preferências de lembretes serão removidas.</p>
   <form onSubmit={remove}><fieldset disabled={busy}><label>Senha atual<input name="password" type="password" autoComplete="current-password" minLength={12} maxLength={128} required /></label>
    <label className="check-option"><input name="confirm" value="yes" type="checkbox" required />Confirmo que quero excluir minha conta.</label>
    {error&&<p role="alert" className="error">{error}</p>}
    <button type="submit" className="primary">{busy?'Excluindo…':'Excluir minha conta definitivamente'}</button>
    <button type="button" className="secondary" onClick={()=>{setOpen(false);setError('');trigger.current?.focus();}}>Cancelar</button>
   </fieldset></form></div>}
 </section>;
}
