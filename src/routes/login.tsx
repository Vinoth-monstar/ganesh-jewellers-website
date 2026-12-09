import { useState } from 'react'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { authClient } from '@/lib/auth-client'
import { useAction } from '@/lib/actions'
import { validateInput } from '@/lib/monstarx/validation'
import { loginInput } from '@/lib/inputs'
import { getAdminIdentity } from '@/server/admin'
import { Brand } from '@/components/Brand'
export const Route = createFileRoute('/login')({ loader: () => getAdminIdentity(), component: Login })
function Login() {
  const identity = Route.useLoaderData()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const login = useAction(async ({ data }: { data: { email: string; password: string } }) => authClient.signIn.email(data), { validate: ({ data }) => validateInput(loginInput, data), onSuccess: () => navigate({ to: '/admin' }) })
  const logout = useAction(() => authClient.signOut())
  return <div className="min-h-screen"><header className="bg-maroon py-6"><div className="page-width"><Brand/></div></header><main className="mx-auto w-full max-w-lg px-5 py-16"><p className="eyebrow">Being Social · Ganesh Jewellers</p><h1 className="mt-4 font-serif text-5xl">Showroom desk</h1><p className="body-copy mt-4">Authorised access to customer enquiries and the shop's daily rates.</p>{identity ? <div className="admin-card mt-8"><p className="break-words">Signed in as {identity.email}.</p>{identity.isAdmin ? <Link to="/admin" className="btn btn-maroon mt-5">Open the desk</Link> : <p className="mt-4 text-sm">This account does not have administrator access. Ask the project owner to approve your role in Backend → Users.</p>}<button className="mt-5 block text-maroon underline underline-offset-4" disabled={logout.pending} onClick={() => logout.run()}>{logout.pending ? 'Signing out…' : 'Sign out / switch account'}</button>{logout.error && <p role="alert" className="alert mt-4">{logout.error}</p>}</div> : <form noValidate className="admin-card mt-8" onSubmit={e => { e.preventDefault(); login.run({ data: { email, password } }) }}><fieldset disabled={!login.ready} className="space-y-5"><div><label htmlFor="email" className="field-label">Email address</label><input id="email" type="email" autoComplete="username" required value={email} onChange={e => setEmail(e.target.value)} className="field" aria-invalid={!!login.fieldErrors.email} aria-describedby="email-error"/><p id="email-error" className="field-error">{login.fieldErrors.email}</p></div><div><label htmlFor="password" className="field-label">Password</label><input id="password" type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} className="field" aria-invalid={!!login.fieldErrors.password} aria-describedby="password-error"/><p id="password-error" className="field-error">{login.fieldErrors.password}</p></div><button type="submit" disabled={login.pending} className="btn btn-maroon w-full">{login.pending ? 'Signing in…' : 'Sign in'}</button></fieldset>{login.error && <p role="alert" className="alert mt-5">{login.error}</p>}{login.uncertain && <Link to="/admin" className="mt-4 block underline">Check whether you are signed in</Link>}</form>}<Link to="/" className="mt-7 inline-block text-sm text-maroon underline underline-offset-4">← Back to the website</Link></main></div>
}
