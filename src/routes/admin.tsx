import { createFileRoute, Link, Outlet, redirect, useNavigate } from '@tanstack/react-router'
import { getAdminIdentity } from '@/server/admin'
import { authClient } from '@/lib/auth-client'
import { useAction } from '@/lib/actions'
export const Route = createFileRoute('/admin')({ beforeLoad: async () => { const identity = await getAdminIdentity(); if (!identity?.isAdmin) throw redirect({ to: '/login' }); return { identity } }, component: AdminLayout })
function AdminLayout() {
  const { identity } = Route.useRouteContext()
  const navigate = useNavigate()
  const logout = useAction(() => authClient.signOut(), { onSuccess: () => navigate({ to: '/login' }) })
  return <div className="min-h-screen"><header className="sticky top-0 z-40 border-b border-gold/30 bg-maroon text-cream"><div className="page-width flex flex-wrap items-center justify-between gap-4 py-4"><Link to="/admin" className="font-serif text-2xl">Ganesh Jewellers · Desk</Link><div className="flex flex-wrap items-center gap-5 text-sm"><Link to="/">View website ↗</Link><button className="border border-cream/40 bg-maroon px-4 py-2 text-cream" onClick={() => logout.run()} disabled={logout.pending}>{logout.pending ? 'Signing out…' : 'Sign out'}</button></div></div>{logout.error && <p role="alert" className="page-width pb-3">{logout.error}</p>}</header><main className="page-width py-10"><p className="break-all text-xs text-maroon">Signed in as {identity.email}</p><nav aria-label="Desk navigation" className="my-7 flex flex-wrap gap-3 border-b border-gold/30 pb-6"><Link to="/admin" activeOptions={{ exact: true }} activeProps={{ className: 'btn btn-maroon' }} className="btn btn-outline">Launch notes</Link><Link to="/admin/rates" activeProps={{ className: 'btn btn-maroon' }} className="btn btn-outline">Daily rates</Link><Link to="/admin/enquiries" search={{ page: 1 }} activeProps={{ className: 'btn btn-maroon' }} className="btn btn-outline">Enquiry inbox</Link></nav><Outlet/></main></div>
}
