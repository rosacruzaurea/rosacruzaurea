import {afterEach,it,expect,vi} from 'vitest';import {render,screen} from '@testing-library/react';import userEvent from '@testing-library/user-event';import {App} from '../../src/App';
afterEach(()=>vi.unstubAllGlobals());
it('uses the demo HTTP cookie contract, hides form after me, and clears only simulated state',async()=>{
 let signedIn=false;const fetch=vi.fn(async(url,options)=>{if(url==='/api/config')return Response.json({apiVersion:1,authEnabled:true,authMode:'demo'});if(url==='/api/me')return signedIn?Response.json({demo:true,user:{id:'demo-session',name:'Teste',email:'pessoa@example.test'}}):Response.json({message:'Sem sessão'},{status:401});if(url==='/api/demo/enter'){expect(JSON.parse(options.body)).toEqual({email:'pessoa@example.test'});signedIn=true;return Response.json({demo:true,success:true});}if(url==='/api/demo/delete'){signedIn=false;return Response.json({demo:true,success:true});}throw Error('Unexpected request '+url);});vi.stubGlobal('fetch',fetch);const user=userEvent.setup();render(<App/>);
 await screen.findByLabelText('Email');expect(screen.queryByLabelText('Senha')).toBeNull();await user.type(screen.getByLabelText('Email'),'pessoa@example.test');await user.click(screen.getByRole('button',{name:'Entrar na simulação'}));await screen.findByRole('heading',{name:'Já logado como pessoa@example.test'});expect(screen.queryByLabelText('Email')).toBeNull();
 await user.click(screen.getByRole('button',{name:'Excluir conta'}));await user.click(screen.getByRole('button',{name:'Cancelar'}));expect(fetch.mock.calls.some(c=>c[0]==='/api/demo/delete')).toBe(false);
 await user.click(screen.getByRole('button',{name:'Excluir conta'}));await user.click(screen.getByRole('button',{name:'Confirmar encerramento da simulação'}));await screen.findByText(/Não havia conta gravada/);expect(screen.getByLabelText('Email')).toBeVisible();
 expect(fetch.mock.calls.every(c=>c[1].credentials==='same-origin'&&c[1].cache==='no-store')).toBe(true);expect(fetch.mock.calls.some(c=>String(c[0]).startsWith('/api/auth/')||String(c[0]).startsWith('/api/push/'))).toBe(false);
});
it('never submits a real email to the simulator',async()=>{
 const fetch=vi.fn(async url=>url==='/api/config'?Response.json({apiVersion:1,authEnabled:true,authMode:'demo'}):Response.json({message:'Sem sessão'},{status:401}));vi.stubGlobal('fetch',fetch);const user=userEvent.setup();render(<App/>);await user.type(await screen.findByLabelText('Email'),'fixture@example.com');await user.click(screen.getByRole('button',{name:'Entrar na simulação'}));expect(await screen.findByRole('alert')).toHaveTextContent('Use um email fictício');expect(fetch.mock.calls.some(c=>c[0]==='/api/demo/enter')).toBe(false);
});
it('restores the demo identity through me without browser storage',async()=>{
 const fetch=vi.fn(async url=>url==='/api/config'?Response.json({apiVersion:1,authEnabled:true,authMode:'demo'}):Response.json({demo:true,user:{id:'demo-session',email:'reload@example.test',name:'Teste'}}));vi.stubGlobal('fetch',fetch);render(<App/>);await screen.findByRole('heading',{name:'Já logado como reload@example.test'});expect(screen.queryByLabelText('Email')).toBeNull();
});
it('does not display a real auth identity under the demo contract',async()=>{
 vi.stubGlobal('fetch',vi.fn(async url=>url==='/api/config'?Response.json({apiVersion:1,authEnabled:true,authMode:'demo'}):Response.json({user:{email:'not-a-demo@example.test'}})));render(<App/>);expect(await screen.findByRole('alert')).toHaveTextContent('Resposta incompatível');expect(screen.queryByText(/Já logado como/)).toBeNull();
});
