import {afterEach,it,expect,vi} from 'vitest';import {render,screen,waitFor,fireEvent} from '@testing-library/react';import userEvent from '@testing-library/user-event';
import {App} from '../../src/App';import {DeleteAccount} from '../../src/DeleteAccount';
vi.mock('../../src/NotificationSettings',()=>({NotificationSettings:()=>null}));
afterEach(()=>{vi.unstubAllGlobals();window.history.replaceState(null,'','/');localStorage.clear();});
it.each([404,503])('allows preview typing but never sends credentials without API (%s)',async status=>{
 const fetch=vi.fn().mockResolvedValue(new Response('Missing',{status}));vi.stubGlobal('fetch',fetch);const user=userEvent.setup();render(<App/>);
 await screen.findByText(/Prévia do formulário/);const email=screen.getByLabelText('Email'),password=screen.getByLabelText('Senha');expect(email).toBeEnabled();expect(password).toBeEnabled();expect(email).toHaveAttribute('autocomplete','off');
 await user.type(email,'pessoa@example.test');await user.type(password,'Synthetic password 123!');expect(email).toHaveValue('pessoa@example.test');expect(password).toHaveValue('Synthetic password 123!');expect(screen.getByRole('button',{name:'Entrar'})).toBeDisabled();
 await user.keyboard('{Enter}');fireEvent.submit(email.closest('form')!);
 await user.click(screen.getByRole('button',{name:'Criar conta'}));const name=screen.getByLabelText('Nome');await user.type(name,'Pessoa Fictícia');expect(name).toHaveValue('Pessoa Fictícia');expect(screen.getByRole('button',{name:'Criar conta'})).toBeDisabled();fireEvent.submit(name.closest('form')!);
 await user.click(screen.getByRole('button',{name:'Entrar'}));await user.click(screen.getByRole('button',{name:'Reenviar confirmação de email'}));expect(screen.getByLabelText('Email')).toBeEnabled();expect(screen.getByRole('button',{name:'Enviar confirmação'})).toBeDisabled();fireEvent.submit(screen.getByLabelText('Email').closest('form')!);
 expect(fetch.mock.calls.every(c=>c[0]==='/api/config')).toBe(true);expect(JSON.stringify(fetch.mock.calls)).not.toContain('pessoa@example.test');expect(localStorage.length).toBe(0);expect(screen.queryByText(/Já logado como/)).toBeNull();
});
it('uses server-confirmed identity, not localStorage, and hides login inputs',async()=>{
 localStorage.setItem('user',JSON.stringify({email:'forged@example.test'}));vi.stubGlobal('fetch',vi.fn(async url=>url==='/api/config'?Response.json({apiVersion:1,authEnabled:true}):Response.json({user:{id:'fixture',name:'Pessoa',email:'verified@example.test'}})));
 render(<App/>);expect(await screen.findByRole('heading',{name:'Já logado como verified@example.test'})).toBeVisible();expect(screen.queryByLabelText('Email')).toBeNull();expect(screen.queryByLabelText('Senha')).toBeNull();expect(screen.getByRole('button',{name:'Excluir conta'})).toBeVisible();expect(screen.queryByText(/forged@example/)).toBeNull();
});
it('requires explicit confirmation and password, permits cancel and only reports server success',async()=>{
 const fetch=vi.fn().mockResolvedValue(Response.json({success:true}));vi.stubGlobal('fetch',fetch);const onDeleted=vi.fn(),user=userEvent.setup();render(<DeleteAccount onDeleted={onDeleted}/>);
 await user.click(screen.getByRole('button',{name:'Excluir conta'}));await user.click(screen.getByRole('button',{name:'Cancelar'}));expect(fetch).not.toHaveBeenCalled();
 await user.click(screen.getByRole('button',{name:'Excluir conta'}));await user.type(screen.getByLabelText('Senha atual'),'Synthetic password 123!');await user.click(screen.getByLabelText(/Confirmo que quero/));await user.click(screen.getByRole('button',{name:'Excluir minha conta definitivamente'}));
 expect(onDeleted).toHaveBeenCalledTimes(1);expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({password:'Synthetic password 123!',confirm:true});expect(fetch.mock.calls[0][0]).toBe('/api/auth/delete-user');
});
it('keeps the account when deletion fails and clears the typed password',async()=>{
 vi.stubGlobal('fetch',vi.fn().mockResolvedValue(Response.json({message:'Não foi possível excluir.'},{status:400})));const onDeleted=vi.fn(),user=userEvent.setup();render(<DeleteAccount onDeleted={onDeleted}/>);
 await user.click(screen.getByRole('button',{name:'Excluir conta'}));await user.type(screen.getByLabelText('Senha atual'),'Synthetic password 123!');await user.click(screen.getByLabelText(/Confirmo que quero/));await user.click(screen.getByRole('button',{name:'Excluir minha conta definitivamente'}));
 expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível excluir.');expect(onDeleted).not.toHaveBeenCalled();expect(screen.getByLabelText('Senha atual')).toHaveValue('');
});
it('does not flash login fields while the server is checking the existing session',async()=>{
 const fetch=vi.fn(async url=>url==='/api/config'?Response.json({apiVersion:1,authEnabled:true}):new Promise(()=>{}));vi.stubGlobal('fetch',fetch);
 render(<App/>);await waitFor(()=>expect(fetch.mock.calls.some(c=>c[0]==='/api/me')).toBe(true));await screen.findByText('Verificando sua sessão…');expect(screen.queryByLabelText('Email')).toBeNull();expect(screen.queryByLabelText('Senha')).toBeNull();
});

it.each([401,503])('handles session check status %s without trusting stored identity',async status=>{
 const fetch=vi.fn(async url=>url==='/api/config'?Response.json({apiVersion:1,authEnabled:true}):Response.json({message:'Synthetic session response'},{status}));vi.stubGlobal('fetch',fetch);
 render(<App/>);const email=await screen.findByLabelText('Email');expect(email).toBeEnabled();if(status===503)expect(screen.getByRole('button',{name:'Entrar'})).toBeDisabled();else expect(screen.getByRole('button',{name:'Entrar'})).toBeEnabled();
 expect(screen.queryByText(/Já logado como/)).toBeNull();expect(screen.queryByRole('button',{name:'Excluir conta'})).toBeNull();
});
