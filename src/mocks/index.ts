import { employees } from './employees'

export { employees } from './employees'
export { leaveHistory } from './leaveHistory'
export { overtime } from './overtime'
export { policies } from './policies'
export { faqs } from './faq'
export { TODAY } from './today'

export function getEmployee(id: string) {
  return employees.find((e) => e.id === id)
}
