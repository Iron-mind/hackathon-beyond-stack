import { requiredName } from '../access/accounts'
import { administration } from '../families/familyService'
import type { DemoState, Goal, Plan } from '../models'
import { planIssue, project } from './planning'

export function savePlan(state: DemoState, userId: string, plan: Plan | null, familyId?: string) {
  if (familyId) administration(state, familyId, userId)
  const key = familyId ?? userId
  if (!plan) {
    delete state.plans[key]
    return
  }
  const issue = planIssue(plan)
  if (issue) throw new Error(issue)
  project(plan)
  state.plans[key] = plan
}

export function saveGoal(state: DemoState, userId: string, goal: Goal) {
  administration(state, goal.familyId, userId)
  const name = requiredName(goal.name)
  if (goal.target <= 0 || goal.current < 0)
    throw new Error('Introduce montos válidos para el objetivo.')
  const index = state.goals.findIndex(
    (item) => item.id === goal.id && item.familyId === goal.familyId,
  )
  if (index === -1) state.goals.push({ ...goal, name })
  else state.goals[index] = { ...goal, name }
}

export function deleteGoal(state: DemoState, userId: string, familyId: string, goalId: string) {
  administration(state, familyId, userId)
  state.goals = state.goals.filter((item) => item.id !== goalId || item.familyId !== familyId)
}
