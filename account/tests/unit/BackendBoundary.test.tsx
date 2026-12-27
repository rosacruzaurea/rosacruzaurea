import {afterEach,it,expect,vi} from 'vitest';import {render,screen} from '@testing-library/react';import {BackendBoundary} from '../../src/BackendBoundary';
afterEach(()=>vi.unstubAllGlobals());
it.each([404,500])('does not expose input fields on API failure %s',async status=>{vi.stubGlobal('fetch',vi.fn().mockResolvedValue(new Response('Unavailable',{status})));render(<BackendBoundary><input aria-label="Email" /></BackendBoundary>);await screen.findByText(/não solicita dados de cadastro/);expect(screen.queryByLabelText('Email')).toBeNull();});
it.each([{apiVersion:2,authEnabled:true},{apiVersion:1,authEnabled:false}])('rejects an incompatible or disabled API',async config=>{vi.stubGlobal('fetch',vi.fn().mockResolvedValue(Response.json(config)));render(<BackendBoundary><input aria-label="Email" /></BackendBoundary>);await screen.findByText(/não solicita dados de cadastro/);expect(screen.queryByLabelText('Email')).toBeNull();});
it('opens the existing interface only after the API contract is confirmed',async()=>{vi.stubGlobal('fetch',vi.fn().mockResolvedValue(Response.json({apiVersion:1,authEnabled:true})));render(<BackendBoundary><input aria-label="Email" /></BackendBoundary>);expect(await screen.findByLabelText('Email')).toBeVisible();});

it('removes the confirmation fragment even when the API is unavailable',async()=>{
 const {App}=await import('../../src/App');window.history.replaceState(null,'','/lembretes/?confirmar-email#token=synthetic-only');
 const fetch=vi.fn().mockResolvedValue(new Response('Unavailable',{status:503}));vi.stubGlobal('fetch',fetch);render(<App/>);
 expect(window.location.hash).toBe('');await screen.findByText(/Prévia do formulário/);expect(screen.getByLabelText('Email')).toBeEnabled();expect(screen.getByRole('button',{name:'Entrar'})).toBeDisabled();expect(JSON.stringify(fetch.mock.calls)).not.toContain('synthetic-only');window.history.replaceState(null,'','/');
});
