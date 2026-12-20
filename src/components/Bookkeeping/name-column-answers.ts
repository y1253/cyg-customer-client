import type { CustomNameAnswer, NameAnswerTarget } from '@/api/customColumns'

/** The default answer of `target` in `columnId`, if it has one. */
export function defaultOf(answers: CustomNameAnswer[], columnId: number, target: NameAnswerTarget) {
  return answers.find(
    (a) =>
      a.columnId === columnId &&
      (target.subNameId !== undefined
        ? a.subNameId === target.subNameId
        : a.subNameId === null && a.name?.toLowerCase() === target.name.toLowerCase()),
  )
}
