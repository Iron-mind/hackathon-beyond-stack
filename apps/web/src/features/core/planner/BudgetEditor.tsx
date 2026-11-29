import { Button } from '@/shared/ui'
import { money, percent } from '../currencies'
import type { Plan } from '../models'
import { PlanAmount } from './PlanAmount'
import { allocation, planIssue, switchMode, totals } from './planning'

const colors = [
  '--psf-blue-600',
  '--psf-lime-300',
  '--psf-blue-300',
  '--psf-navy-700',
  '--psf-green-600',
  '--psf-amber-400',
  '--psf-slate-400',
  '--psf-navy-950',
]

export function BudgetEditor({
  plan,
  edit,
  onChange,
  reference,
}: {
  plan: Plan
  edit: boolean
  onChange: (plan: Plan) => void
  reference: number
}) {
  const assigned = totals(plan)
  const issue = planIssue(plan)
  return (
    <section className="core-panel core-stack">
      <h2>Distribución del presupuesto</h2>
      {edit ? (
        <>
          <div className="core-fields">
            <PlanAmount
              label="Presupuesto en USD"
              value={plan.budget}
              onChange={(budget) => onChange({ ...plan, budget })}
            />
            <label>
              Distribuir por
              <select
                value={plan.mode}
                disabled={
                  plan.mode === 'percent'
                    ? assigned.basisPoints > 10_000
                    : assigned.amount > plan.budget
                }
                onChange={(event) => onChange(switchMode(plan, event.target.value as Plan['mode']))}
              >
                <option value="percent">Porcentajes</option>
                <option value="amount">Montos</option>
              </select>
            </label>
          </div>
          <div>
            <Button variant="secondary" onClick={() => onChange({ ...plan, budget: reference })}>
              Usar saldo disponible
            </Button>
          </div>
        </>
      ) : (
        <p>
          {money(plan.budget)} · {plan.mode === 'percent' ? 'Por porcentajes' : 'Por montos'}
        </p>
      )}
      <div
        className="core-budget-bar"
        role="img"
        aria-label={
          'Distribución del presupuesto: ' + percent(assigned.basisPoints / 100) + ' asignado'
        }
      >
        {plan.categories.map((category, index) => {
          const value = allocation(plan, category)
          return (
            <span
              key={category.id}
              style={{
                flexBasis: Math.min(100, value.basisPoints / 100) + '%',
                background: 'var(' + colors[index % colors.length] + ')',
              }}
            />
          )
        })}
      </div>
      <dl className="core-details">
        <dt>Asignado</dt>
        <dd>
          {money(assigned.amount)} · {percent(assigned.basisPoints / 100)}
        </dd>
        <dt>Pendiente de asignar</dt>
        <dd>
          {money(Math.max(0, plan.budget - assigned.amount))} ·{' '}
          {percent(Math.max(0, 10_000 - assigned.basisPoints) / 100)}
        </dd>
      </dl>
      {issue && (
        <p className="core-negative" role="alert">
          {issue}
        </p>
      )}
      {plan.budget > reference && (
        <p>El presupuesto supera tu saldo disponible de {money(reference)}.</p>
      )}
      {plan.categories.some(
        (category) =>
          allocation(plan, category).basisPoints === 0 && allocation(plan, category).amount === 0,
      ) && <p>Hay categorías sin asignación.</p>}
      <ul className="core-list">
        {plan.categories.map((category, index) => {
          const value = allocation(plan, category)
          const update = (details: Partial<typeof category>) =>
            onChange({
              ...plan,
              categories: plan.categories.map((item) =>
                item.id === category.id ? { ...item, ...details } : item,
              ),
            })
          return (
            <li className="core-category" key={category.id}>
              <div className="core-inline">
                <span
                  className="core-swatch"
                  style={{ background: 'var(' + colors[index % colors.length] + ')' }}
                  aria-hidden="true"
                />
                {edit ? (
                  <label>
                    Nombre de categoría
                    <input
                      value={category.name}
                      maxLength={100}
                      required
                      onChange={(event) => update({ name: event.target.value })}
                    />
                  </label>
                ) : (
                  <strong>{category.name}</strong>
                )}
              </div>
              {edit && (
                <PlanAmount
                  key={plan.mode}
                  label={plan.mode === 'percent' ? 'Porcentaje' : 'Monto en USD'}
                  value={plan.mode === 'percent' ? category.basisPoints : category.amount}
                  onChange={(amount) =>
                    update(plan.mode === 'percent' ? { basisPoints: amount } : { amount })
                  }
                  max={plan.mode === 'percent' ? 100 : undefined}
                />
              )}
              <span>
                {money(value.amount)} · {percent(value.basisPoints / 100)}
              </span>
              {edit && (
                <Button
                  variant="ghost"
                  aria-label={'Eliminar categoría ' + category.name}
                  onClick={() =>
                    onChange({
                      ...plan,
                      categories: plan.categories.filter((item) => item.id !== category.id),
                    })
                  }
                >
                  Eliminar
                </Button>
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
                categories: [
                  ...plan.categories,
                  { id: crypto.randomUUID(), name: 'Nueva categoría', amount: 0, basisPoints: 0 },
                ],
              })
            }
          >
            Agregar categoría
          </Button>
        </div>
      )}
    </section>
  )
}
