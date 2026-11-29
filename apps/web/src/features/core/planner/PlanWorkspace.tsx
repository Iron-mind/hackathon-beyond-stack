import { useState } from 'react'
import { Link } from 'react-router'
import { Button } from '@/shared/ui'
import { BudgetEditor } from './BudgetEditor'
import { periods } from '../models'
import type { Period, Plan } from '../models'
import { OperationFeedback } from '../ui/OperationFeedback'
import { newPlan, planIssue } from './planning'
import { savePlan } from './planService'
import { ProjectionEditor } from './ProjectionEditor'
import { act } from '../store'
import { useOperation } from '../ui/useOperation'

export function PlanWorkspace({
  actorId,
  familyId,
  familyName,
  stored,
  reference,
  canEdit,
}: {
  actorId: string
  familyId?: string
  familyName?: string
  stored?: Plan
  reference: number
  canEdit: boolean
}) {
  const [draft, setDraft] = useState<Plan>()
  const plan = draft ?? stored
  const operation = useOperation()
  return (
    <div className="core-stack">
      {familyId && (
        <Link className="core-link" to={'/familias/' + familyId}>
          ← {familyName}
        </Link>
      )}
      <header className="core-heading">
        <h1>{familyId ? 'Planificación familiar' : 'Planificador financiero'}</h1>
        <p>Organiza tu presupuesto y simula escenarios. Tus cambios en el plan no mueven fondos.</p>
      </header>
      {!plan && (
        <section className="core-panel core-stack">
          <h2>Sin plan financiero activo</h2>
          <p>
            {canEdit
              ? 'Crea un plan para distribuir el presupuesto y estimar el saldo futuro.'
              : 'El administrador puede crear un plan para este círculo.'}
          </p>
          {canEdit && (
            <div>
              <Button onClick={() => setDraft(newPlan(reference))}>Crear plan</Button>
            </div>
          )}
        </section>
      )}
      {plan && (
        <form
          className="core-stack"
          onSubmit={(event) => {
            event.preventDefault()
            if (!draft || !canEdit) return
            const issue = planIssue(draft)
            if (issue) {
              operation.fail(new Error(issue))
              return
            }
            void operation.run(async () => {
              await act(actorId, (state, user) => savePlan(state, user.id, draft, familyId))
              setDraft(undefined)
            }, 'Plan guardado.')
          }}
        >
          <section className="core-panel core-stack">
            {draft ? (
              <div className="core-fields">
                <label>
                  Nombre del plan
                  <input
                    required
                    maxLength={100}
                    value={plan.name}
                    onChange={(event) => setDraft({ ...plan, name: event.target.value })}
                  />
                </label>
                <label>
                  Período
                  <select
                    value={plan.period}
                    onChange={(event) =>
                      setDraft({ ...plan, period: event.target.value as Period })
                    }
                  >
                    {Object.entries(periods).map(([key, name]) => (
                      <option key={key} value={key}>
                        {name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            ) : (
              <div className="core-row">
                <div>
                  <h2>{plan.name}</h2>
                  <p>Período · {periods[plan.period]}</p>
                </div>
                {canEdit && (
                  <div className="core-actions">
                    <Button onClick={() => setDraft(structuredClone(plan))}>Editar plan</Button>
                    <Button
                      variant="secondary"
                      onClick={() =>
                        operation.confirm(
                          'Eliminar plan',
                          'Se eliminará el plan activo.',
                          () =>
                            act(actorId, (state, user) => savePlan(state, user.id, null, familyId)),
                          'Plan eliminado.',
                        )
                      }
                    >
                      Eliminar plan
                    </Button>
                  </div>
                )}
              </div>
            )}
          </section>
          <BudgetEditor
            plan={plan}
            edit={!!draft && canEdit}
            onChange={setDraft}
            reference={reference}
          />
          <ProjectionEditor
            plan={plan}
            edit={!!draft && canEdit}
            onChange={setDraft}
            reference={reference}
          />
          {draft && canEdit && (
            <div className="core-actions">
              <Button type="submit" disabled={operation.busy}>
                Guardar plan
              </Button>
              <Button
                variant="secondary"
                disabled={operation.busy}
                onClick={() => setDraft(undefined)}
              >
                Descartar cambios
              </Button>
            </div>
          )}
        </form>
      )}
      {familyId && (
        <div>
          <Link className="btn btn--secondary" to={'/familias/' + familyId + '/objetivos'}>
            Ver objetivos familiares
          </Link>
        </div>
      )}
      <OperationFeedback operation={operation} />
    </div>
  )
}
