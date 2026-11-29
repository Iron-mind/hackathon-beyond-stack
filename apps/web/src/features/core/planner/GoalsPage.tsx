import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { Button } from '@/shared/ui'
import { money, percent, units } from '../currencies'
import { Modal } from '../ui/Modal'
import { goalCategories } from '../models'
import type { Goal } from '../models'
import { OperationFeedback } from '../ui/OperationFeedback'
import { deleteGoal, saveGoal } from './planService'
import { activeUser, act, useDemo } from '../store'
import { useOperation } from '../ui/useOperation'

const day = 86_400_000

export function GoalsPage() {
  const { familyId } = useParams()
  const { state } = useDemo()
  const user = activeUser(state)!
  const family = familyId ? state.families[familyId] : undefined
  const [editing, setEditing] = useState<Goal | 'new'>()
  const [today] = useState(Date.now)
  const operation = useOperation()
  if (!family?.members[user.id])
    return (
      <section className="core-panel core-stack">
        <h1>Familia no disponible</h1>
        <Link className="core-link" to="/familias">
          Volver a familias
        </Link>
      </section>
    )
  const admin = family.administratorId === user.id
  const goals = state.goals.filter((item) => item.familyId === family.id)
  const draft = editing === 'new' ? undefined : editing
  return (
    <div className="core-stack">
      <Link className="core-link" to={'/familias/' + family.id}>
        ← {family.name}
      </Link>
      <header className="core-row core-heading">
        <div>
          <h1>Objetivos familiares</h1>
          <p>El progreso declarado es informativo. No reserva dinero del fondo.</p>
        </div>
        {admin && <Button onClick={() => setEditing('new')}>Nuevo objetivo</Button>}
      </header>
      {goals.length ? (
        <div className="core-grid core-grid--split">
          {goals.map((goal) => {
            const fraction = goal.current / goal.target
            const remaining = Math.max(0, goal.target - goal.current)
            const deadline = goal.date ? new Date(goal.date + 'T23:59:59') : null
            const days = deadline ? Math.ceil((deadline.getTime() - today) / day) : 0
            const status = !remaining
              ? 'Completado'
              : deadline && days <= 0
                ? 'Fecha vencida'
                : 'En progreso'
            const category = goalCategories[goal.category]
            return (
              <article key={goal.id} className="core-panel core-stack">
                <div className="core-inline">
                  <span className="core-symbol" aria-hidden="true">
                    {category[1]}
                  </span>
                  <div>
                    <h2>{goal.name}</h2>
                    <p>
                      {category[0]} · {status}
                    </p>
                  </div>
                </div>
                {goal.description && <p>{goal.description}</p>}
                <progress
                  value={Math.min(1, fraction)}
                  max="1"
                  aria-label={'Progreso de ' + goal.name}
                />
                <div className="core-row">
                  <strong>
                    {money(goal.current)} de {money(goal.target)}
                  </strong>
                  <strong>{percent(fraction * 100)}</strong>
                </div>
                <dl className="core-details">
                  <dt>Pendiente</dt>
                  <dd>{money(remaining)}</dd>
                  <dt>Fecha objetivo</dt>
                  <dd>{deadline?.toLocaleDateString('es-CO') ?? 'Sin fecha'}</dd>
                  {deadline && days > 0 && remaining > 0 && (
                    <>
                      <dt>Aporte mensual aproximado</dt>
                      <dd>{money(Math.ceil(remaining / Math.ceil(days / 30)))}</dd>
                    </>
                  )}
                </dl>
                {admin && (
                  <div className="core-actions">
                    <Button variant="secondary" onClick={() => setEditing(goal)}>
                      Editar objetivo
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={() =>
                        operation.confirm(
                          'Eliminar objetivo',
                          'Se eliminará ' + goal.name + '.',
                          () =>
                            act(user.id, (next, actor) =>
                              deleteGoal(next, actor.id, family.id, goal.id),
                            ),
                          'Objetivo eliminado.',
                        )
                      }
                    >
                      Eliminar
                    </Button>
                  </div>
                )}
              </article>
            )
          })}
        </div>
      ) : (
        <p className="core-empty">Todavía no hay objetivos familiares.</p>
      )}
      {editing && admin && (
        <Modal
          title={draft ? 'Editar objetivo' : 'Nuevo objetivo'}
          busy={operation.busy}
          onClose={() => setEditing(undefined)}
        >
          <form
            className="core-stack"
            onSubmit={(event) => {
              event.preventDefault()
              const data = new FormData(event.currentTarget)
              try {
                const goal: Goal = {
                  id: draft?.id ?? crypto.randomUUID(),
                  familyId: family.id,
                  name: String(data.get('name')),
                  description: String(data.get('description')).trim(),
                  category: data.get('category') as Goal['category'],
                  target: units(String(data.get('target'))),
                  current: units(String(data.get('current')), true),
                  date: String(data.get('date')),
                }
                void operation.run(async () => {
                  await act(user.id, (next, actor) => saveGoal(next, actor.id, goal))
                  setEditing(undefined)
                }, 'Objetivo guardado.')
              } catch (error) {
                operation.fail(error)
              }
            }}
          >
            <label>
              Nombre
              <input name="name" defaultValue={draft?.name} required maxLength={100} />
            </label>
            <label>
              Descripción (opcional)
              <textarea name="description" defaultValue={draft?.description} maxLength={300} />
            </label>
            <label>
              Categoría
              <select name="category" defaultValue={draft?.category}>
                {Object.entries(goalCategories).map(([key, [name]]) => (
                  <option key={key} value={key}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
            <div className="core-fields">
              <label>
                Monto objetivo en USD
                <input
                  name="target"
                  type="number"
                  min="0.01"
                  step="0.01"
                  required
                  defaultValue={draft ? draft.target / 100 : undefined}
                />
              </label>
              <label>
                Monto acumulado en USD
                <input
                  name="current"
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  defaultValue={draft ? draft.current / 100 : 0}
                />
              </label>
            </div>
            <label>
              Fecha objetivo (opcional)
              <input name="date" type="date" defaultValue={draft?.date} />
            </label>
            <div>
              <Button type="submit" disabled={operation.busy}>
                Guardar objetivo
              </Button>
            </div>
          </form>
          <OperationFeedback operation={operation} />
        </Modal>
      )}
      {!editing && <OperationFeedback operation={operation} />}
    </div>
  )
}
