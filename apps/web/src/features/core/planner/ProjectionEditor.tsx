import { Button } from '@/shared/ui'
import { money } from '../currencies'
import { periods } from '../models'
import type { Movement, Plan } from '../models'
import { PlanAmount } from './PlanAmount'
import { project } from './planning'
import { ProjectionChart } from './ProjectionChart'

export function ProjectionEditor({
  plan,
  edit,
  reference,
  onChange,
}: {
  plan: Plan
  edit: boolean
  reference: number
  onChange: (plan: Plan) => void
}) {
  const projection = project(plan)
  const status =
    projection.net > 0
      ? 'Superávit por período'
      : projection.net < 0
        ? 'Déficit por período'
        : 'Equilibrio'
  return (
    <section className="core-panel core-stack">
      <h2>Proyección financiera</h2>
      {edit ? (
        <>
          <div className="core-fields">
            <PlanAmount
              label="Saldo inicial en USD"
              value={plan.initial}
              onChange={(initial) => onChange({ ...plan, initial })}
            />
            <label>
              Horizonte (períodos)
              <input
                type="number"
                min="1"
                max="60"
                required
                value={plan.horizon || ''}
                onChange={(event) => onChange({ ...plan, horizon: Number(event.target.value) })}
              />
            </label>
          </div>
          <div>
            <Button variant="secondary" onClick={() => onChange({ ...plan, initial: reference })}>
              Proyectar desde el saldo actual
            </Button>
          </div>
        </>
      ) : (
        <p>
          Saldo inicial de {money(plan.initial)} · {plan.horizon} períodos
        </p>
      )}
      {(['income', 'expense'] as const).map((type) => {
        const movements = plan.movements.filter((item) => item.type === type)
        return (
          <div className="core-stack" key={type}>
            <h3>
              {type === 'income' ? 'Ingresos recurrentes' : 'Gastos recurrentes y extraordinarios'}
            </h3>
            {movements.length === 0 && <p className="core-empty">Sin movimientos.</p>}
            <ul className="core-list">
              {movements.map((item) => {
                const update = (details: Partial<Movement>) =>
                  onChange({
                    ...plan,
                    movements: plan.movements.map((movement) =>
                      movement.id === item.id ? { ...movement, ...details } : movement,
                    ),
                  })
                return (
                  <li className="core-category" key={item.id}>
                    {edit ? (
                      <>
                        <label>
                          Nombre del movimiento
                          <input
                            required
                            maxLength={100}
                            value={item.name}
                            onChange={(event) => update({ name: event.target.value })}
                          />
                        </label>
                        <PlanAmount
                          label="Monto en USD"
                          value={item.amount}
                          onChange={(amount) => update({ amount })}
                        />
                        <label>
                          Frecuencia
                          <select
                            value={item.frequency}
                            onChange={(event) =>
                              update({ frequency: event.target.value as Movement['frequency'] })
                            }
                          >
                            {Object.entries(periods).map(([key, label]) => (
                              <option key={key} value={key}>
                                {label}
                              </option>
                            ))}
                            {type === 'expense' && (
                              <option value="once">Una vez · primer período</option>
                            )}
                          </select>
                        </label>
                        <Button
                          variant="ghost"
                          onClick={() =>
                            onChange({
                              ...plan,
                              movements: plan.movements.filter(
                                (movement) => movement.id !== item.id,
                              ),
                            })
                          }
                          aria-label={'Eliminar movimiento ' + item.name}
                        >
                          Eliminar
                        </Button>
                      </>
                    ) : (
                      <>
                        <strong>{item.name}</strong>
                        <span>
                          {money(item.amount)} ·{' '}
                          {item.frequency === 'once'
                            ? 'Una vez · primer período'
                            : periods[item.frequency]}
                        </span>
                      </>
                    )}
                  </li>
                )
              })}
            </ul>
            {edit && (
              <div>
                <Button
                  variant="secondary"
                  onClick={() =>
                    onChange({
                      ...plan,
                      movements: [
                        ...plan.movements,
                        {
                          id: crypto.randomUUID(),
                          type,
                          name: type === 'income' ? 'Nuevo ingreso' : 'Nuevo gasto',
                          amount: 0,
                          frequency: plan.period,
                        },
                      ],
                    })
                  }
                >
                  {type === 'income' ? 'Agregar ingreso' : 'Agregar gasto'}
                </Button>
              </div>
            )}
          </div>
        )
      })}
      <ul className="core-grid">
        <li className="core-mini">
          <span>Ingresos por período</span>
          <strong>{money(projection.income)}</strong>
        </li>
        <li className="core-mini">
          <span>Gastos por período</span>
          <strong>{money(projection.expenses)}</strong>
        </li>
        <li className="core-mini">
          <span>{status}</span>
          <strong className={projection.net < 0 ? 'core-negative' : 'core-positive'}>
            {money(projection.net)}
          </strong>
        </li>
        <li className="core-mini">
          <span>Saldo proyectado</span>
          <strong>{money(projection.final)}</strong>
        </li>
      </ul>
      {projection.extraordinary > 0 && (
        <p>Gasto extraordinario en el primer período · {money(projection.extraordinary)}.</p>
      )}
      {projection.immediateAdditional > 0 && (
        <p>
          Aporte necesario para cubrir el primer período · {money(projection.immediateAdditional)}.
        </p>
      )}
      <ProjectionChart balances={projection.balances} />
      {projection.net < 0 ? (
        <div className="core-stack">
          <p>
            Tus gastos superan tus ingresos en {money(projection.additional)} por{' '}
            {projection.periodName}.
          </p>
          <p>
            Aporte recurrente para equilibrar ingresos y gastos · {money(projection.additional)} por{' '}
            {projection.periodName}.
          </p>
        </div>
      ) : (
        <p>
          {projection.net > 0
            ? 'Tus ingresos cubren tus gastos. Puedes destinar el excedente al ahorro.'
            : 'Tus ingresos y gastos están en equilibrio.'}
        </p>
      )}
      {projection.exhaustion !== null && (
        <p>
          Agotamiento estimado ·{' '}
          {projection.exhaustion === 0
            ? 'Saldo agotado desde el inicio'
            : projection.exhaustion + ' períodos'}
          .
        </p>
      )}
    </section>
  )
}
