import { Button } from '@/shared/ui'
import type { Family } from '../models'

export function FamilyForm({
  family,
  busy,
  onSave,
}: {
  family?: Family
  busy: boolean
  onSave: (name: string, description: string) => void
}) {
  return (
    <form
      className="core-stack"
      onSubmit={(event) => {
        event.preventDefault()
        const fields = new FormData(event.currentTarget)
        onSave(String(fields.get('name')), String(fields.get('description')))
      }}
    >
      <label>
        Nombre de la familia
        <input name="name" defaultValue={family?.name} required maxLength={100} />
      </label>
      <label>
        Descripción (opcional)
        <textarea name="description" defaultValue={family?.description} maxLength={300} />
      </label>
      <div>
        <Button type="submit" disabled={busy}>
          {family ? 'Guardar cambios' : 'Conectar a mi familia'}
        </Button>
      </div>
    </form>
  )
}
