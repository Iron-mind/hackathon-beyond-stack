import { useState } from 'react'
import { Link, Navigate } from 'react-router'
import { Button } from '@/shared/ui'
import { login } from './accounts'
import { demoEmails } from '../demoData'
import { OperationFeedback } from '../ui/OperationFeedback'
import { activeUser, mutate, useDemo } from '../store'
import { useOperation } from '../ui/useOperation'
import './AuthPage.css'

export function AuthPage({ register = false }: { register?: boolean }) {
  const { state, warning, loading } = useDemo()
  const operation = useOperation()
  const [email, setEmail] = useState('')
  if (loading)
    return (
      <p className="core-loading" role="status">
        Cargando Irovak…
      </p>
    )
  if (activeUser(state)) return <Navigate to="/" replace />
  return (
    <main className="auth core">
      <section className="auth__brand">
        <p className="core-brand">
          IROVAK<span>Family Care AI</span>
        </p>
        <div className="core-stack">
          <h1>Cuida de los tuyos, estés donde estés.</h1>
          <p>Una billetera para enviar, compartir y planificar en familia.</p>
        </div>
        <p className="core-demo">
          <span></span> Demostración · Dinero ficticio
        </p>
      </section>
      <section className="auth__form core-stack" aria-labelledby="auth-title">
        <h2 id="auth-title">{register ? 'Crear cuenta' : 'Iniciar sesión'}</h2>
        <p>Usa un correo de prueba y una contraseña ficticia.</p>
        {warning && <p role="alert">{warning}</p>}
        <form
          className="core-stack"
          onSubmit={(event) => {
            event.preventDefault()
            const data = new FormData(event.currentTarget)
            void operation.run(
              () =>
                mutate((draft, now) =>
                  login(
                    draft,
                    email,
                    String(data.get('password')),
                    now,
                    register
                      ? {
                          name: String(data.get('name')),
                          confirmation: String(data.get('confirmation')),
                        }
                      : undefined,
                  ),
                ),
              'Sesión iniciada.',
            )
          }}
        >
          {register && (
            <label>
              Nombre
              <input name="name" required maxLength={100} autoComplete="name" />
            </label>
          )}
          <label>
            Correo electrónico
            <input
              name="email"
              type="email"
              required
              maxLength={254}
              value={email}
              autoComplete="email"
              onChange={(event) => setEmail(event.target.value)}
            />
          </label>
          <label>
            Contraseña ficticia
            <input
              name="password"
              type="password"
              required
              autoComplete={register ? 'new-password' : 'off'}
            />
          </label>
          {register && (
            <label>
              Confirmar contraseña
              <input name="confirmation" type="password" required autoComplete="new-password" />
            </label>
          )}
          <Button type="submit" disabled={operation.busy}>
            {register ? 'Crear cuenta' : 'Entrar'}
          </Button>
        </form>
        <OperationFeedback operation={operation} />
        <p>
          {register ? '¿Ya tienes una cuenta?' : '¿Primera vez en Irovak?'}{' '}
          <Link className="core-link" to={register ? '/login' : '/registro'}>
            {register ? 'Inicia sesión' : 'Regístrate'}
          </Link>
        </p>
        {!register && (
          <details>
            <summary>Cuentas de demostración</summary>
            <ul className="core-actions">
              {demoEmails.map((address) => (
                <li key={address}>
                  <Button variant="secondary" onClick={() => setEmail(address)}>
                    {address.split('@')[0]}
                  </Button>
                </li>
              ))}
            </ul>
          </details>
        )}
      </section>
    </main>
  )
}
