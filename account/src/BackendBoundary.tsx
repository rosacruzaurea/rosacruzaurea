import {useEffect,useState,type ReactNode} from 'react';
import {api} from './api';
export function BackendBoundary({children,fallback}:{children:ReactNode;fallback?:(state:'checking'|'unavailable')=>ReactNode}){
 const [state,setState]=useState<'checking'|'ready'|'unavailable'>('checking');
 useEffect(()=>{const controller=new AbortController();
  void api<{apiVersion?:number;authEnabled?:boolean}>('/api/config',undefined,AbortSignal.any([controller.signal,AbortSignal.timeout(8000)])).then(config=>{
   if(!controller.signal.aborted)setState(config.apiVersion===1&&config.authEnabled===true?'ready':'unavailable');
  }).catch(()=>{if(!controller.signal.aborted)setState('unavailable');});
  return()=>controller.abort();
 },[]);
 if(state==='ready')return children;
 if(fallback)return fallback(state);
 return <div className="confirmation-page"><section className="card" aria-labelledby="availability-title"><h1 id="availability-title">Lembretes</h1><p>Escolha receber notificações das palestras e de outras atividades. Cada preferência será opcional e poderá ser desativada.</p>{state==='checking'?<p role="status">Verificando a disponibilidade do cadastro…</p>:<p role="status">O cadastro e o login ainda não estão disponíveis neste ambiente. Esta tela não solicita dados de cadastro.</p>}<p><a href="../palestras-ao-vivo/">Voltar às palestras ao vivo</a></p></section></div>;
}
